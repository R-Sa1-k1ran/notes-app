// suppose if some route not find
import { Link } from "react-router-dom";

export default function NotFound(){
    return (
        <div style={{padding: 20}}>
            <h2>404: Page not found</h2>
            <Link to="/">Go Home</Link>
        </div>
    )
}