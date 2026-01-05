import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import Playlists from "./pages/Playlist";
import PlaylistDetails from "./pages/PlaylistDetails";
import ProtectedRoute from "./routes/ProtectedRoute";
import MusicPlayer from "./components/MusicPlayer";
import SelectPlaylist from "./pages/SelectPlaylist";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/home" element={<Home />} />
      <Route path="/player" element={<MusicPlayer />} />
      <Route path="/select-playlist" element={<SelectPlaylist />} />

      <Route
        path="/playlists"
        element={
          <ProtectedRoute>
            <Playlists />
          </ProtectedRoute>
        }
      />

      <Route
        path="/playlists/:id"
        element={
          <ProtectedRoute>
            <PlaylistDetails />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}