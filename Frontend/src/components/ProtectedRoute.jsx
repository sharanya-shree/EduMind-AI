import { Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase/firebase";

function ProtectedRoute({ children }) {

  const [user, setUser] = useState(undefined);

  useEffect(() => {

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {

      setUser(currentUser);

    });

    return () => unsubscribe();

  }, []);

  if (user === undefined) {

    return <h2 style={{ color: "white", textAlign: "center", marginTop: "100px" }}>Loading...</h2>;

  }

  return user ? children : <Navigate to="/login" replace />;

}

export default ProtectedRoute;