
// on updating react routes and AuthContext
import { Routes, Route } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Login from './components/Login'
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import GuestRoute from "./components/GuestRoute";
import NotesPage from "./pages/NotesPage";
import NoteDetailPage from "./pages/NoteDetailPage";
import NotFound from "./pages/NotFound";


export default function App(){
    const { checking } = useAuth()
    if(checking) return <p style={{padding:20}}>Checking Session...</p>


    return(
        <Routes>
            {/* layout routes don't have paths, they are wrappers, and no props due to AuthContext*/}
            <Route element={<GuestRoute />}> {/*avoids from re-login*/}
                <Route path="/login" element={<Login />}/>
            </Route>

            <Route element={<ProtectedRoute />}> 
                <Route element={<Layout />}> {/*standard layout for notes app, like a navbar*/}
                    <Route index element={<NotesPage/>}/>
                    <Route path="notes/:id" element={<NoteDetailPage/>}/>
                </Route>
            </Route>

            <Route path="*" element={<NotFound/>}/>
        </Routes>
    )
}

