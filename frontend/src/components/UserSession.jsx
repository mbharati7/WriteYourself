import { useAuth } from "../context/AuthContext";

import {
  JournalProvider
} from "../context/JournalContext";

import App from "../App";


function UserSession() {

  const { user } = useAuth();

  return (

    <JournalProvider key={user?.id || "guest"}>

      <App />

    </JournalProvider>

  );
}

export default UserSession;