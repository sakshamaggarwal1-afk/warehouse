import { useEffect, useState } from "react";

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Grid,
  Stack,
  
  Typography,
} from "@mui/material";
//@ts-ignore
const { VITE_APP_BACKEND } = import.meta.env;
import MuiAlert from "@mui/material/Alert";

import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import LocalFireDepartmentIcon from "@mui/icons-material/LocalFireDepartment";
import HealthAndSafetyIcon from "@mui/icons-material/HealthAndSafety";
// import SecurityIcon from "@mui/icons-material/Security";
// import EmergencyIcon from "@mui/icons-material/Emergency";
import GppMaybeIcon from "@mui/icons-material/GppMaybe";

import { DataGrid, GridColDef } from "@mui/x-data-grid";

import { socket } from "../../services/socket";

const SOSDashboard = () => {
  const [alerts, setAlerts] = useState<any[]>([]);

  const [error, setError] = useState("");
  const [mappings, setMappings] =
  useState<any[]>([]);

  useEffect(() => {
    const loadSOS =
  async () => {

    try {

      const res =
        await fetch(
          `${VITE_APP_BACKEND}/sos`
        );

      const data =
        await res.json();

        const mappingRes =
  await fetch(
    `${VITE_APP_BACKEND}/post-sos-mapping`
  );

const mappingData =
  await mappingRes.json();

setMappings(
  mappingData.data || []
);

      setAlerts(
        (data.data || []).map(
          (x: any) => ({
            id: x._id,
            ...x,
          })
        )
      );

    } catch (err) {

      console.error(err);
    }
  };

loadSOS();
const interval =
  setInterval(() => {
    loadSOS();
  }, 2000);

    socket.on("newSOSAlert", (data) => {
      setAlerts((prev) => [
        {
          id: data._id,
          ...data,
        },
        ...prev,
      ]);
    });

    socket.on("sosResolved", (data) => {

  console.log(
    "SOS RESOLVED:",
    data
  );

  setAlerts((prev) =>
    prev.map((x) =>
      x._id === data._id
        ? {
            ...x,

            status: "RESOLVED",

            resolvedAt:
              data.resolvedAt,

            resolvedBy:
              data.resolvedBy,
          }
        : x
    )
  );
});

    return () => {
      clearInterval(interval);
      socket.off("newSOSAlert");
      socket.off("sosResolved");
    };
  }, []);

  const activeCount = alerts.filter(
    (x) => x.status !== "RESOLVED"
  ).length;
  const fireCount = alerts.filter(
  (x) =>
    x.sosType === "FIRE" &&
    x.status !== "RESOLVED"
).length;

const medicalCount = alerts.filter(
  (x) =>
    x.sosType === "MEDICAL" &&
    x.status !== "RESOLVED"
).length;

// const panicCount = alerts.filter(
//   (x) =>
//     x.sosType === "PANIC" &&
//     x.status !== "RESOLVED"
// ).length;

const terrorCount = alerts.filter(
  (x) =>
    x.sosType ===
      "TERROR_ATTACK" &&
    x.status !== "RESOLVED"
).length;

const emergencyCount = alerts.filter(
  (x) =>
    x.sosType ===
      "EMERGENCY" &&
    x.status !== "RESOLVED"
).length;

  const resolvedCount = alerts.filter(
    (x) => x.status === "RESOLVED"
  ).length;

  const cols: GridColDef[] = [
    {
      field: "sosType",
      headerName: "SOS Type",
      flex: 1,

      renderCell: ({ row }) => {
        const type = row.sosType;

        let icon = (
          <WarningAmberIcon />
        );

        if (type === "FIRE") {
          icon = (
            <LocalFireDepartmentIcon color="error" />
          );
        }

        if (type === "MEDICAL") {
          icon = (
            <HealthAndSafetyIcon color="info" />
          );
        }

        // if (type === "PANIC") {
        //   icon = (
        //     <SecurityIcon color="warning" />
        //   );
        // }

        return (
          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
          >
            {icon}

            <Typography>
              {type}
            </Typography>
          </Stack>
        );
      },
    },

   {
  field: "postId",
headerName: "Post",
  flex: 1.2,

  renderCell: ({ row }) => (
    <Typography>
      {
        row.postId?.postNumber ||
        row.postId?.postName ||
        "-"
      }
    </Typography>
  ),
},

    {
  field: "deviceId",
  headerName: "Device ID",
  flex: 1,

  renderCell: ({ row }) => {
     console.log("ROW", row);

  console.log("MAPPINGS", mappings);

   const mapping =
  mappings.find(
    (x) =>
      x.postId?.postNumber ===
      (
        row.postId?.postNumber ||
        row.postId
      )
  );

    const foundConfig =
      mapping?.sosConfigurations?.find(
        (y: any) =>
          y.sosType ===
          row.sosType
      );

    return (
      <Typography>
        {
          foundConfig?.deviceId ||
          "-"
        }
      </Typography>
    );
  },
},

// {
//   field: "deviceId",
//   headerName: "Device ID",
//   flex: 1,

//   renderCell: ({ row }) => {

//     const postId =
//       row.postId?._id ||
//       row.postId;

//     const mapping =
//       mappings.find(
//         (x) =>
//           (
//             x.postId?._id ||
//             x.postId
//           ) === postId
//       );

//     const foundConfig =
//       mapping?.sosConfigurations?.find(
//         (y: any) =>
//           y.sosType ===
//           row.sosType
//       );

//     return (
//       <Typography>
//         {
//           foundConfig?.deviceId ||
//           row.deviceId ||
//           "-"
//         }
//       </Typography>
//     );
//   },
// }


    {
      field: "message",
      headerName: "Message",
      flex: 1.5,
    },

    {
      field: "status",
      headerName: "Status",
      flex: 1,

      renderCell: ({ row }) => (
        <Chip
          label={row.status}
          color={
            row.status ===
            "RESOLVED"
              ? "success"
              : "error"
          }
        />
      ),
    },

    {
      field: "createdAt",
      headerName: "Time",
      flex: 1.5,

      renderCell: ({ row }) => (
        <Typography>
          {new Date(
            row.createdAt
          ).toLocaleString()}
        </Typography>
      ),
    },
    {
  field: "resolvedBy",
  headerName: "Resolved By",
  flex: 1,
},

{
  field: "resolvedAt",
  headerName: "Resolved Time",
  flex: 1.5,

  renderCell: ({ row }) => (
    <Typography>
      {row.resolvedAt
        ? new Date(
            row.resolvedAt
          ).toLocaleString()
        : "-"}
    </Typography>
  ),
},

   {
  field: "actions",
  headerName: "Actions",
  flex: 1,

  renderCell: ({ row }) => (
    <Button
      variant="contained"
      color="success"
      size="small"
      disabled={
        row.status ===
        "RESOLVED"
      }
      onClick={async () => {

      await fetch(
  `${VITE_APP_BACKEND}/sos/${row.id}/resolve`,
  {
    method: "PATCH",

    headers: {
      "Content-Type":
        "application/json",
    },

    body: JSON.stringify({
      resolvedBy: "Admin",
    }),
  }
);
      }}
    >
      {row.status ===
      "RESOLVED"
        ? "RESOLVED"
        : "RESOLVE"}
    </Button>
  ),
},
  ];

  return (
    <Box
      sx={{
        maxWidth: 1700,
        mx: "auto",
        width: "100%",
      }}
    >
      <Typography
        variant="h4"
        mb={3}
        fontWeight="bold"
      >
        SOS Emergency Dashboard
      </Typography>

      {error && (
        <Alert severity="error">
          {error}
        </Alert>
      )}

      {/* STATS */}
      <Grid
        container
        spacing={2}
        mb={3}
      >
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6">
                Total Alerts
              </Typography>

              <Typography variant="h3">
                {alerts.length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card
            sx={{
              background:
                "rgba(255,0,0,0.1)",
            }}
          >
            <CardContent>
              <Typography variant="h6">
                Active Alerts
              </Typography>

              <Typography
                variant="h3"
                color="error"
              >
                {activeCount}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card
            sx={{
              background:
                "rgba(0,255,0,0.1)",
            }}
          >
            <CardContent>
              <Typography variant="h6">
                Resolved
              </Typography>

              <Typography
                variant="h3"
                color="success.main"
              >
                {resolvedCount}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card
            sx={{
              background:
                "rgba(255,165,0,0.1)",
            }}
          >
            <CardContent>
              <Typography variant="h6">
                System Status
              </Typography>
              <br/>

              <Chip
                color="success"
                label="LIVE"
              />
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* SOS TYPES */}
      <Grid
        container
        spacing={2}
        mb={3}
      >
        {[
  {
    label: "FIRE",
    icon: (
      <LocalFireDepartmentIcon />
    ),
    color: "#ff4d4f",
    count: fireCount,
  },

  {
    label: "MEDICAL",
    icon: (
      <HealthAndSafetyIcon />
    ),
    color: "#1890ff",
    count: medicalCount,
  },

  // {
  //   label: "PANIC",
  //   icon: (
  //     <SecurityIcon />
  //   ),
  //   color: "#faad14",
  //   count: panicCount,
  // },

  {
    label: "TERROR ATTACK",
    icon: (
      <GppMaybeIcon />
    ),
    color: "#722ed1",
    count: terrorCount,
  },

  {
    label: "EMERGENCY",
    icon: (
      <WarningAmberIcon />
    ),
    color: "#ff7875",
    count: emergencyCount,
  },
].map((x) => (
          <Grid
            item
            xs={12}
            md={3}
            key={x.label}
          >
            <Card>
              <CardContent>
                <Stack
                  direction="row"
                  spacing={2}
                  alignItems="center"
                >
                  <Box
                    sx={{
                      color: x.color,
                    }}
                  >
                    {x.icon}
                  </Box>

                  <Box>
                    <Typography variant="h6">
                      {x.label}
                    </Typography>

                   <Typography variant="body2">
  {x.count} Active Alerts
</Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* LIVE ALERT TABLE */}
      <Card>
        <CardContent>
          <Typography
            variant="h6"
            mb={2}
          >
            Live Emergency Alerts
          </Typography>

          <div
            style={{
              height: 600,
            }}
          >
            <DataGrid
              rows={alerts}
              columns={cols}
            />
          </div>
        </CardContent>
      </Card>
    </Box>
  );
};

export default SOSDashboard;