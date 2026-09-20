import React, { useEffect } from "react";
import Snackbar from "@mui/material/Snackbar";
import { useRecoilState } from "recoil";
import axios from "axios";
import { notificationsState } from "../../states/state";

// @ts-ignore
const { VITE_APP_BACKEND } = import.meta.env;

const CustomSnackbar = () => {
  const [notifications, setNotifications] = useRecoilState(notificationsState);

  const getBackgroundColor = (type: string) => {
    switch (type) {
      case "success":
        return "#4caf50";

      case "error":
        return "#f44336";

      case "warning":
        return "#ff9800";

      case "info":
        return "#2196f3";

      case "sos":
        return "#d32f2f";

      default:
        return "#333";
    }
  };

  const handleClose = async (notification: any) => {
    if (notification.type === "sos") {
      try {
        const currentSOSId = localStorage.getItem("currentSOSId");

        if (currentSOSId) {
          await axios.put(
            `${VITE_APP_BACKEND}/api/sos/close/${currentSOSId}`,
            {},
            {
              headers: {
                Authorization: `Bearer ${JSON.parse(
                  localStorage.getItem("access_token") || "",
                )}`,
              },
            },
          );

          console.log("✅ SOS closed API called");
        }
      } catch (error) {
        console.error("❌ Error closing SOS:", error);
      }
    }

    setNotifications((prev) =>
      prev.filter((item) => item.id !== notification.id),
    );
  };

  return (
    <>
      {notifications.map((notification, index) => (
        <Snackbar
          key={notification.id}
          open={true}
          anchorOrigin={{
            vertical: "top",
            horizontal: "right",
          }}
          sx={{
            top: `${80 + index * 70}px !important`,
            right: "20px !important",
          }}
          message={
            <span
              style={{
                backgroundColor: getBackgroundColor(notification.type),
                padding: "8px 16px",
                borderRadius: 4,
                color: "#fff",
                fontWeight: 500,
                display: "inline-block",
                minWidth: "280px",
              }}
            >
              {notification.text}
            </span>
          }
          action={
            notification.type === "sos" ? (
              <button
                onClick={() => handleClose(notification)}
                style={{
                  color: "#fff",
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  marginRight: "8px",
                }}
              >
                CLOSE
              </button>
            ) : undefined
          }
        />
      ))}
    </>
  );
};

export default CustomSnackbar;
