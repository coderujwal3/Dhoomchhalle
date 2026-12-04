# Dhoomchhalle

Dhoomchhalle is a full-stack travel guide for Varanasi. It helps travellers explore places and food, compare hotels, calculate transport fares, plan routes on a map, review stays, and save useful information. The platform also includes traveller, verifier, and admin experiences for moderation and operations.

## Features

- **Interactive Varanasi guide** for ghats, temples, landmarks, food, transport, and local guides
- **Hotel discovery** with category and budget filters, details, amenities, photos, contact information, and user reviews
- **Saved hotels** and personal hotel favourites
- **Route planning** with Leaflet/OpenStreetMap, OSRM alternatives, travel modes, passenger counts, and fare estimates
- **Transport and timing information** through dedicated public modules
- **Fare checks** with saved fare-check history in the user dashboard
- **AI travel chatbot** powered by Groq-compatible chat completions, with memory, pinned messages, feedback, and streaming support
- **Verified user profiles** with avatars, bios, QR sharing, reviews, reports, and login activity
- **Review moderation** through verifier and admin workflows
- **Admin dashboard** for users, hotels, reviews, reports, analytics, settings, and verifier applications
- **Authentication** with registration, JWT sessions, refresh tokens, optional 2FA, password reset, logout, and account suspension checks

## Technology Stack

### Frontend

- React 19
- Vite 7
- React Router 7
- Tailwind CSS 4
- Axios
- Leaflet and React Leaflet
- Chart.js, Recharts
- GSAP, Motion, Lenis
- Three.js and postprocessing
- Cloudinary-ready image uploads
- Vercel Analytics and Speed Insights

### Backend

- Node.js
- Express 5
- MongoDB and Mongoose
- JWT authentication
- bcrypt password hashing
- express-validator
- Helmet and CORS
- express-mongo-sanitize
- express-rate-limit
- Multer and Cloudinary
- Resend email delivery
- Groq API for chatbot responses
- OSRM for route calculations

## System Diagrams

### Application Workflow

```mermaid
flowchart TD
    Visitor[Traveller or visitor] --> Client[React web application]
    Client -->|Browse places, hotels, transport| PublicAPI[Public API modules]
    Client -->|Sign in or register| AuthAPI[Authentication API]
    AuthAPI --> AuthCheck{Credentials valid<br/>and account active?}
    AuthCheck -->|No| AuthError[Return validation or auth error]
    AuthCheck -->|Yes| Token[Issue or refresh JWT session]
    Token --> Client

    Client -->|Protected request with session| AccessCheck{Authenticated<br/>and authorized?}
    AccessCheck -->|No| Denied[Return 401 or 403]
    AccessCheck -->|Yes| FeatureAPI[Feature API modules]
    PublicAPI --> FeatureAPI

    FeatureAPI --> Data[MongoDB]
    FeatureAPI -->|Route request| OSRM[OSRM routing service]
    FeatureAPI -->|Chat request| Groq[Groq chat API]
    FeatureAPI -->|Upload media| Cloudinary[Cloudinary]
    FeatureAPI -->|OTP or email| Resend[Resend email service]
    Data --> FeatureAPI
    OSRM --> FeatureAPI
    Groq --> FeatureAPI
    Cloudinary --> FeatureAPI
    Resend --> FeatureAPI
    FeatureAPI --> Response[JSON or streamed response]
    Response --> Client

    Client -->|Verifier review task| Verifier[Verifier dashboard]
    Verifier -->|Approve or reject| FeatureAPI
    Client -->|Administration task| Admin[Admin dashboard]
    Admin -->|Moderate users, reviews, reports or hotels| FeatureAPI
```

### Data Flow Diagram (DFD)

This DFD shows the main data exchanges between users, the application, persistent stores, and external providers.

```mermaid
flowchart LR
    Traveller[Traveller / visitor]
    Verifier[Verifier]
    Admin[Administrator]

    subgraph App[Dhoomchhalle application]
        Web[1. React client]
        API[2. Express API<br/>validation, authentication, authorization]
        Auth[3. Authentication and role checks]
        Travel[4. Travel features<br/>hotels, places, routes, fares, timings]
        Community[5. Community features<br/>profiles, reviews, favourites, reports]
        Operations[6. Admin and verifier workflows]
        Chat[7. Chatbot]
    end

    DB[(MongoDB)]
    ChatMemory[(In-process chatbot session memory)]
    OSRM[OSRM routing service]
    Groq[Groq API]
    Cloudinary[Cloudinary media storage]
    Resend[Resend email service]

    Traveller -->|Searches, credentials, reviews, fare and route inputs| Web
    Verifier -->|Moderation decisions| Web
    Admin -->|Management and moderation actions| Web
    Web -->|API requests, session token, uploads| API
    API --> Auth
    Auth -->|Identity and permissions| API
    API --> Travel
    API --> Community
    API --> Operations
    API --> Chat

    Travel <-->|Places, hotel, transport, timing, route and fare records| DB
    Community <-->|Users, profiles, reviews, favourites, reports, logs| DB
    Operations <-->|Users, reviews, reports, hotels, settings| DB
    Chat <-->|Conversation context and pinned messages| ChatMemory
    Travel <-->|Route coordinates and route results| OSRM
    Chat <-->|Prompt and generated response| Groq
    API <-->|Image upload and media URL| Cloudinary
    Auth <-->|Verification and account emails| Resend

    API -->|JSON, errors, or streamed chat output| Web
    Web -->|Feature results and status| Traveller
    Web -->|Review queue and decisions| Verifier
    Web -->|Administration results| Admin
```

### Entity-Relationship Diagram (ERD)

The diagram represents the main persisted entities and their Mongoose references. `Report.entityId` is polymorphic: the target type is stored in `entityType`, so it is intentionally not shown as a direct foreign-key relationship. Fare-check ownership is optional because fare checks can be created without an account.

```mermaid
erDiagram
    USER ||--o| PROFILE : has
    USER ||--o{ REVIEW : writes
    HOTEL ||--o{ REVIEW : receives
    USER o|--o{ REVIEW : moderates
    USER ||--o{ FAVOURITE : saves
    HOTEL ||--o{ FAVOURITE : is_saved_as
    USER ||--o{ REPORT : submits
    USER o|--o{ REPORT : resolves
    USER o|--o{ FARE_CHECK_LOG : performs
    USER ||--o{ TRANSPORT_LOG : records
    USER ||--o{ REFRESH_TOKEN : owns
    USER ||--o{ LOGIN_ACTIVITY : generates
    TRANSPORT_TYPE ||--o{ TRANSPORT_PRICE : prices

    USER {
        ObjectId _id PK
        string name
        string email UK
        string phone
        string role
        boolean suspended
        boolean twoFactorEnabled
    }
    PROFILE {
        ObjectId _id PK
        ObjectId userId FK, UK
        string bio
        string avatar
        string location
        object preferences
    }
    HOTEL {
        ObjectId _id PK
        string name
        string location
        number latitude
        number longitude
        string category
        number pricePerNight
    }
    REVIEW {
        ObjectId _id PK
        ObjectId hotelId FK
        ObjectId userId FK
        ObjectId verifiedBy FK
        number rating
        string status
        date visitDate
    }
    FAVOURITE {
        ObjectId _id PK
        ObjectId userId FK
        ObjectId hotelId FK
    }
    REPORT {
        ObjectId _id PK
        ObjectId userId FK
        string entityType
        ObjectId entityId
        ObjectId resolvedBy FK
        string status
        string priority
    }
    FARE_CHECK_LOG {
        ObjectId _id PK
        ObjectId userId FK
        string canonicalRouteKey
        string transportType
        number quotedFare
        number expectedFareMid
        string riskLevel
    }
    TRANSPORT_LOG {
        ObjectId _id PK
        ObjectId userId FK
        string transportType
        string fromLocation
        string toLocation
        number fare
        date journeyDate
    }
    REFRESH_TOKEN {
        ObjectId _id PK
        ObjectId userId FK
        string token UK
        date expiresAt
        boolean isRevoked
    }
    LOGIN_ACTIVITY {
        ObjectId _id PK
        ObjectId userId FK
        string status
        date loginTime
        date logoutTime
    }
    TRANSPORT_TYPE {
        ObjectId _id PK
        string typeName UK
    }
    TRANSPORT_PRICE {
        ObjectId _id PK
        ObjectId transportType FK
        string source
        string destination
        number officialPrice
    }
    TRANSPORT_TIMING {
        ObjectId _id PK
        string transportType
        string routeName
        string departureTime
        string arrivalTime
        string frequency
    }
    MAP_PLACE {
        ObjectId _id PK
        string name
        string type
        number longitude
        number latitude
    }
    MAP_ROUTE {
        ObjectId _id PK
        string startHash
        string endHash
        string profile
        number distanceMeters
        number durationSeconds
    }
    ROUTE {
        ObjectId _id PK
        string source
        string destination
        number totalDistance
        string fastestTime
        number cheapestCost
    }
    MAP_TRANSPORT {
        ObjectId _id PK
        string name UK
        number costPerKm
        number baseFare
        boolean isActive
    }
```

`TRANSPORT_TIMING`, `MAP_PLACE`, `MAP_ROUTE`, `ROUTE`, and `MAP_TRANSPORT` are independent collections in the current schema; the route caches and route listings do not reference one another by ObjectId.

## Project Structure

```text
Dhoomchhalle/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── Admin/
│   │   │   ├── Chatbot/
│   │   │   ├── Verifier/
│   │   │   ├── auth/
│   │   │   ├── common/
│   │   │   ├── hotels/
│   │   │   ├── modals/
│   │   │   ├── reviews/
│   │   │   ├── transport/
│   │   │   ├── user-dashboard/
│   │   │   └── user-profile/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── lib/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   └── utils/
│   ├── package.json
│   └── vite.config.js
└── server/
    ├── config/
    ├── middlewares/
    ├── modules/
    │   ├── admin/
    │   ├── chatbot/
    │   ├── fareCheck/
    │   ├── favourite/
    │   ├── hotel/
    │   ├── map/
    │   ├── profile/
    │   ├── report/
    │   ├── review/
    │   ├── route/
    │   ├── timing/
    │   ├── transport/
    │   ├── transportLog/
    │   ├── user/
    │   └── verifier/
    ├── services/
    ├── test/
    ├── utils/
    ├── app.js
    ├── package.json
    └── server.js
```

## Getting Started

### Prerequisites

- Node.js 20 or newer
- npm
- MongoDB, local or hosted
- An OSRM endpoint (the public endpoint is the default fallback)
- Optional external services:
  - Groq API for chatbot replies
  - Cloudinary for avatar and hotel media
  - Resend for OTP and verifier/admin emails

### 1. Clone the repository

```bash
git clone https://github.com/coderujwal3/Dhoomchhalle.git
cd Dhoomchhalle
```

### 2. Configure the backend

Create `server/.env`:

```env
PORT=3000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/dhoomchhalle
JWT_SECRET_KEY=replace-with-a-long-random-secret

CLIENT_ORIGIN=http://localhost:5173
OSRM_BASE_URL=https://router.project-osrm.org

GROQ_API_KEY=
CHATBOT_MODEL=llama-3.3-70b-versatile
CHATBOT_TIMEOUT_MS=12000

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

RESEND_API_KEY=
EMAIL_FROM=Dhoomchhalle <no-reply@your-verified-domain.example>
ADMIN_EMAIL=admin@example.com
```

`GROQ_API_KEY` is also compatible with `API_KEY`. Resend settings are required for email flows. Cloudinary settings are required for uploaded avatars and hotel photos.

### 3. Install and run the backend

```bash
cd server
npm install
npm run dev
```

The server starts at `http://localhost:3000` by default. On startup it connects to MongoDB and seeds the database with default hotel, place, and transport records when collections are empty.

Useful backend commands:

```bash
npm run dev     # Development server with nodemon
npm start       # Production-style server
npm test        # Health endpoint test
```

### 4. Configure the frontend

Create `client/.env.local`:

```env
VITE_API_BASE_URL=http://localhost:3000/api/v1
VITE_API_URL=http://localhost:3000/api/v1
```

`VITE_API_BASE_URL` is the primary API setting. The chatbot also accepts `VITE_API_URL` as an alternative.

### 5. Install and run the frontend

```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173`.

Useful frontend commands:

```bash
npm run dev
npm run build
npm run preview
npm run lint
```

## Environment Variables

| Variable | Component | Required | Purpose |
| --- | --- | --- | --- |
| `MONGO_URI` | Server | Yes | MongoDB connection string |
| `JWT_SECRET_KEY` | Server | Yes | Signs access, refresh, OTP, and reset tokens |
| `PORT` | Server | No | Server port; defaults to `3000` |
| `NODE_ENV` | Server | No | Controls environment-specific behaviour and cookies |
| `CLIENT_ORIGIN` | Server | Recommended | Allowed CORS and email-link origin |
| `OSRM_BASE_URL` | Server | No | OSRM routing API base URL |
| `GROQ_API_KEY` / `API_KEY` | Server | For chatbot | Groq provider API key |
| `CHATBOT_MODEL` | Server | No | Groq model; default is `llama-3.3-70b-versatile` |
| `CHATBOT_TIMEOUT_MS` | Server | No | Provider timeout; default is `12000` ms |
| `CLOUDINARY_CLOUD_NAME` | Server | For uploads | Cloudinary account name |
| `CLOUDINARY_API_KEY` | Server | For uploads | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Server | For uploads | Cloudinary API secret |
| `RESEND_API_KEY` | Server | For email | Resend API key |
| `EMAIL_FROM` | Server | For email | Sender address shown in email |
| `ADMIN_EMAIL` | Server | For verifier workflow | Receives verifier application notifications |
| `VITE_API_BASE_URL` | Client | Recommended | Main `/api/v1` API origin |
| `VITE_API_URL` | Client | No | Chatbot API base fallback |

Do not commit real credentials. The existing server environment file should be treated as local configuration.

## Routes

### Public client routes

| Route | Purpose |
| --- | --- |
| `/` | Varanasi landing page |
| `/hotels` | Hotel discovery and filters |
| `/hotels/:id` | Hotel detail and reviews |
| `/route-planner` | Interactive route planning |
| `/transport` | Transport information |
| `/timings` | Transport timings |
| `/fare-check` | Fare estimation |
| `/user/:id` | Public user profile |
| `/login` | Sign in |
| `/register` | Traveller or verifier registration |
| `/forgot-password` | Request a password-reset email |
| `/reset-password/:token` | Set a new password |
| `/verify-verifier-email/:token` | Verify a verifier application |

### Authenticated and role routes

| Route | Purpose |
| --- | --- |
| `/dashboard` | Traveller dashboard |
| `/verifier` | Verifier dashboard |
| `/verifier/reviews/pending` | Pending review moderation |
| `/verifier/reviews/approved` | Approved reviews |
| `/verifier/reviews/rejected` | Rejected reviews |
| `/admin` | Admin overview |
| `/admin/users` | User administration |
| `/admin/hotels` | Hotel administration |
| `/admin/addhotelform` | Add a hotel |
| `/admin/reviews` | Review moderation |
| `/admin/reports` | Report management |
| `/admin/analytics` | Platform analytics |
| `/admin/settings` | System settings |
| `/admin/verifier-applications` | Verifier approvals |

## API Overview

The API is served under `/api/v1`. `/api/auth` and `/api/*` map compatibility paths are also registered for older clients.

| Base path | Module |
| --- | --- |
| `/api/v1/auth` | Registration, login, OTP, refresh, logout, password reset |
| `/api/v1/profile` | Profiles and avatars |
| `/api/v1/hotels` | Public hotel listings |
| `/api/v1/reviews` | Hotel reviews and helpful votes |
| `/api/v1/favourites` | Saved hotels |
| `/api/v1/reports` | User reports and admin report resolution |
| `/api/v1/transport-logs` | Personal transport history |
| `/api/v1/fare-checks` | Fare checks and history |
| `/api/v1/places` | Map place discovery |
| `/api/v1/routes` | Route listing and management |
| `/api/v1/route` | OSRM route calculation |
| `/api/v1/fare` | Map fare calculation |
| `/api/v1/transports` | Transport types and pricing |
| `/api/v1/timings` | Public transport schedules |
| `/api/v1/chatbot` and `/api/v1/chat` | Chat, streaming, feedback, memory, and pins |
| `/api/v1/verifier` | Verifier review operations |
| `/api/v1/admin` | Administration and moderation |

The health endpoint is available at:

```text
GET /health
```

## Authentication and Roles

- `traveller`: standard account with dashboards, favourites, reviews, reports, and transport logs
- `verifier`: can moderate submitted reviews after admin approval
- `admin`: manages users, reviews, reports, hotels, settings, and verifier applications
- Additional model roles include `hotel_owner` and `transport`, subject to server authorization rules

Verifier registration uses email verification before the application is sent to the configured administrator. The application remains separate from the account role until approved.

## Security

The server includes:

- JWT verification and user suspension checks
- Role-based access control
- Password hashing with bcrypt
- Helmet security headers
- CORS allowlisting through `CLIENT_ORIGIN`
- MongoDB query sanitization
- Request validation
- Per-route and global rate limiting
- 5 MB JSON/form limits
- Multer upload validation
- Cloudinary media storage

See [SECURITY.md](SECURITY.md) for the responsible disclosure policy and security report process.

## Testing

Run the server health test:

```bash
cd server
npm test
```

The test starts the Express app on an ephemeral port and verifies `GET /health`.

Run the frontend lint and build checks:

```bash
cd client
npm run lint
npm run build
```

## Deployment

### Frontend

The `client` directory is configured for Vercel with an SPA rewrite to `index.html`. Set `VITE_API_BASE_URL` to the deployed backend's `/api/v1` URL at build time.

### Backend

Deploy `server` as a Node.js service and configure MongoDB, JWT, CORS, email, Cloudinary, Groq, and OSRM environment variables. Set `CLIENT_ORIGIN` to the final frontend origin.

The server performs database seeding during startup, so the MongoDB user needs permission to read and insert data.

## Screenshots

Add new project screenshots and a demo URL here when maintainers publish a stable production deployment.

## Contributing

1. Create a focused branch from `main`.
2. Follow the existing React, Express, Mongoose, and module structure.
3. Keep API changes reflected in the relevant frontend service.
4. Run frontend lint/build and the server health test before submitting.
5. Never commit secrets or real personal data.

## Security Reports

To report a vulnerability, email `dhoomchhalle@gmail.com` or follow [SECURITY.md](SECURITY.md). Please report responsibly and do not publicly disclose an unresolved issue.
