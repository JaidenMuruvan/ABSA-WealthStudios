import { createContext, useContext, useEffect, useState } from "react";
import { strategyTracks } from "../../data/StrategyTracks";

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);

  // Load users + current user on mount
  useEffect(() => {
    const syncUserFromStorage = () => {
      const storedUsers = JSON.parse(localStorage.getItem("users")) || [];
      const currentUserId = localStorage.getItem("currentUser");

      setUsers(storedUsers);

      const foundUser = storedUsers.find((user) => user.id === currentUserId);

      setCurrentUser(foundUser || null);
    };

    syncUserFromStorage();

    window.addEventListener("storage", syncUserFromStorage);

    return () => {
      window.removeEventListener("storage", syncUserFromStorage);
    };
  }, []);

  // Syncs users to local storage whenever they change
  useEffect(() => {
    if (users.length > 0) {
      localStorage.setItem("users", JSON.stringify(users));
    }
  }, [users]);

  // Update full user object
  const updateUser = (updatedUser) => {
    const updatedUsers = users.map((user) =>
      user.id === updatedUser.id ? updatedUser : user,
    );

    setUsers(updatedUsers);
    setCurrentUser(updatedUser);
  };

  // Update finance specifically
  const updateUserFinance = (updatedFinance) => {
    if (!currentUser) return;

    const updatedUser = {
      ...currentUser,
      finance: updatedFinance,
    };

    updateUser(updatedUser);
  };

  // Select strategy track
  const selectTrack = (trackId) => {
    if (!currentUser) return;

    const updatedUser = {
      ...currentUser,
      strategyTracks: {
        ...currentUser.strategyTracks,
        selectedTrack: trackId,
        tracks: {
          ...(currentUser.strategyTracks?.tracks || {}),
          [trackId]: {
            progress: {},
          },
        },
      },
    };

    updateUser(updatedUser);
  };

  // Update milestone progress
  const updateTrackProgress = (trackId, milestoneKey, status) => {
    if (!currentUser) return;

    const updatedUser = {
      ...currentUser,
      strategyTracks: {
        ...currentUser.strategyTracks,
        tracks: {
          ...currentUser.strategyTracks?.tracks,
          [trackId]: {
            progress: {
              ...(currentUser.strategyTracks?.tracks?.[trackId]?.progress ||
                {}),
              [milestoneKey]: status,
            },
          },
        },
      },
    };

    updateUser(updatedUser);
  };

  const setTrackProgress = (trackId, newProgress) => {
    if (!currentUser) return;

    const updatedUser = {
      ...currentUser,
      strategyTracks: {
        ...currentUser.strategyTracks,
        tracks: {
          ...currentUser.strategyTracks?.tracks,
          [trackId]: {
            progress: newProgress,
          },
        },
      },
    };

    updateUser(updatedUser);
  };

  return (
    <UserContext.Provider
      value={{
        users,
        currentUser,
        setCurrentUser,
        updateUserFinance,
        selectTrack,
        updateTrackProgress,
        setTrackProgress,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

// Custom hook
export const useUser = () => {
  return useContext(UserContext);
};
