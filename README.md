# Interactive Photo Canvas

An interactive photo editing application built using the MERN Stack. Users can capture photos using their device camera, draw freely on images, add project status stickers, and export their edited photos.

## Features

- **Camera Capture:** Capture photos directly using the device camera.
- **Photo Canvas:** Display captured photos on an interactive canvas.
- **Freehand Drawing:** Draw on photos using mouse or touch input.
- **Sticker Library:** Add project status stickers to photos.
- **Interactive Editing:** Customize the photo with drawings and stickers.
- **Export Image:** Export the edited photo.
- **Discard Changes:** Discard the current editing session.
- **Responsive UI:** Designed to work on desktop and mobile screens.

## Tech Stack

### Frontend
- React.js
- Vite
- JavaScript
- HTML5 Canvas
- CSS

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose

### Additional Technologies
- HTML5 Camera API
- Canvas API
- REST API
- Vercel

## Project Structure

```text
interactive-photo-canvas-mern/
│
├── client/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── ...
│
├── server/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── index.js
│   ├── vercel.json
│   └── package.json
│
├── package.json
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Sharayu2703/interactive_photo_canvas
```

### 2. Navigate to Project Directory

```bash
cd interactive-photo-canvas
```

### 3. Install Dependencies

```bash
npm run install:all
```

### 4. Configure Environment Variables

Create a `.env` file inside the server directory.

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=your_mongodb_connection_string
CLIENT_ORIGIN=http://localhost:5173
MAX_IMAGE_BYTES=12582912
```

### 5. Start the Application

```bash
npm run dev
```

Frontend:

```text
http://localhost:5173
```

Backend:

```text
http://localhost:5000
```

Health Check:

```text
http://localhost:5000/api/health
```

## Camera Permissions

Camera access requires user permission.

For local development, use `localhost`.

For production deployment, use HTTPS to access the device camera.

## Deployment

The application can be deployed using Vercel.

- Frontend: Deploy the `client` directory.
- Backend: Deploy the `server` directory.
- Database: Use MongoDB Atlas.

Deploy the frontend and backend as separate Vercel projects. Set `MONGODB_URI`, `CLIENT_ORIGIN` (the deployed frontend origin), and `NODE_ENV=production` in the backend project's environment. Deploy the backend with the Vercel project root set to `server`. In the frontend project, set build-time `VITE_API_BASE_URL` to the backend origin (for example `https://your-api.vercel.app`) and redeploy. Local development leaves this value empty so Vite's `/api` proxy uses `localhost:5000`.

## Security

- Environment variables are used for sensitive configuration.
- `.env` files should not be committed to GitHub.
- CORS is configured for allowed frontend origins.
- Helmet is used for HTTP security headers.
- Express rate limiting is enabled.

### Design Resources

Project Status Stickers – Figma:

https://www.figma.com/design/Ul8AkOtTiNQa6uHNumE0xI/Project-Status-Stickers

## Author

Developed as part of a hands-on developer hiring challenge.

---

**Interactive Photo Canvas – Capture. Create. Customize.**
