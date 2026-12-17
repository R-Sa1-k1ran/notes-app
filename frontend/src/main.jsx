import { StrictMode } from "react";
import { createRoot } from "react-dom/client"
import { BrowserRouter} from "react-router-dom"
import App from './App'
import { AuthProvider } from "./context/AuthContext";
// ToastProvider higher order than AuthProvider
import { ToastProvider} from "./context/ToastContext" //since we used the ToastContext in AuthContext
import {Provider} from "react-redux" // redux - configureStore(contains the reducers of the slices)
import {store} from "./store/store"


createRoot( document.getElementById("root"))
.render(
  <StrictMode>
    <BrowserRouter>
      <Provider store={store}>
        <ToastProvider>
          <AuthProvider>
            <App />
          </AuthProvider>
        </ToastProvider>
      </Provider>
    </BrowserRouter>
  </StrictMode>
)
