graph TB
    subgraph Client["Client Layer"]
        AdminUI["Admin UI"]
        CustomerUI["Customer UI"]
    end
    
    subgraph NextApp["Next.js Application"]
        Pages["Pages & Routes"]
        Components["Components"]
        API["API Routes"]
    end
    
    subgraph Backend["Backend Services"]
        Auth["Auth Service"]
        DB["Database Bridge"]
        Upload["File Upload Service"]
    end
    
    subgraph Database["Data Layer"]
        Supabase["Supabase DB"]
        Storage["Supabase Storage"]
    end
    
    subgraph External["External Services"]
        i18n["i18n Provider"]
        JWT["JWT Handler"]
    end
    
    AdminUI -->|Requests| Pages
    CustomerUI -->|Requests| Pages
    Pages --> Components
    Pages --> API
    API --> Auth
    API --> DB
    API --> Upload
    Auth --> JWT
    Auth --> Supabase
    DB --> Supabase
    Upload --> Storage
    Components --> i18n
    
    style Client fill:#e1f5ff
    style NextApp fill:#f3e5f5
    style Backend fill:#e8f5e9
    style Database fill:#fff3e0
    style External fill:#fce4ec