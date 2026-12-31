import { useEffect } from "react";
import { useNavigate } from "@/lib/router";
import { useAuth } from "../../hooks/useAuth";

export default function SessionRedirector() {
  const navigate = useNavigate();
  const { sessionExpired } = useAuth();

  useEffect(() => {
    if (sessionExpired) {
      navigate("/login", {
        replace: true,
        state: { sessionExpired: true },
      });
    }
  }, [navigate, sessionExpired]);

  return null;
}
