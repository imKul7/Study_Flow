import React from "react"
import ReactDOM from "react-dom/client"
import AppRoutes from "./routes/AppRoutes"
import { AuthProvider } from "./context/AuthContext"
import { UserProvider } from "./context/UserContext"
import { applyStudyFlowTheme } from "./lib/theme"
import "./index.css"

applyStudyFlowTheme()

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <AuthProvider>
      <UserProvider>
        <AppRoutes />
      </UserProvider>
    </AuthProvider>
  </React.StrictMode>
)