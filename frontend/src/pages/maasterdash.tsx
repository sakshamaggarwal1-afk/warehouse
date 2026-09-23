import { useEffect, useMemo, useState } from "react";

import {
  Box,
  Card,
  Chip,
  Grid,
  Stack,
  Typography,
  IconButton,
  Button,
  Divider,
} from "@mui/material";

import WarehouseIcon from "@mui/icons-material/Warehouse";
import SensorsIcon from "@mui/icons-material/Sensors";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import WifiTetheringIcon from "@mui/icons-material/WifiTethering";
import WifiOffIcon from "@mui/icons-material/WifiOff";
import DeviceThermostatIcon from "@mui/icons-material/DeviceThermostat";
import WaterDropIcon from "@mui/icons-material/WaterDrop";
import ShieldIcon from "@mui/icons-material/Shield";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import MapIcon from "@mui/icons-material/Map";
import RefreshIcon from "@mui/icons-material/Refresh";

import { socket } from "../services/socket";

import { warehouseService } from "../services/warehouse.service";
import { sensorService } from "../services/sensor.service";

/* =========================================================
   TYPES
========================================================= */

interface Warehouse {
  _id: string;
  warehouseName: string;
  warehouseNumber: string;
}

interface Sensor {
  _id: string;
  sensorName: string;
  sensorNumber: string;

  warehouseId:
    | string
    | {
        _id: string;
        warehouseName?: string;
        warehouseNumber?: string;
      };

  currentTemperature?: number;
  currentHumidity?: number;

  temperatureHighThreshold?: number;
  temperatureLowThreshold?: number;

  humidityHighThreshold?: number;
  humidityLowThreshold?: number;

  isOnline?: boolean;

  updatedAt?: string;
}

interface DashboardAlert {
  id: string;
  warehouseId?: string;
  warehouseName: string;

  type: "TEMPERATURE" | "HUMIDITY" | "SENSOR_OFFLINE" | "SOS";

  message: string;

  value?: number;
  limit?: number;

  severity: "CRITICAL" | "HIGH" | "MEDIUM";

  createdAt: string;
}

interface ActivityItem {
  id: string;
  type: "SOS" | "ALERT" | "SYSTEM";
  message: string;
  createdAt: string;
}

/* =========================================================
   HELPERS
========================================================= */

const getWarehouseIdFromSensor = (sensor: Sensor) => {
  if (!sensor?.warehouseId) {
    return "";
  }

  if (typeof sensor.warehouseId === "string") {
    return sensor.warehouseId;
  }

  return sensor.warehouseId?._id || "";
};

const getSensorStatus = (sensor?: Sensor) => {
  if (!sensor) {
    return "NO_SENSOR";
  }

  if (!sensor.isOnline) {
    return "OFFLINE";
  }

  const temperature = Number(sensor.currentTemperature);
  const humidity = Number(sensor.currentHumidity);

  if (
    Number.isFinite(temperature) &&
    temperature > Number(sensor.temperatureHighThreshold)
  ) {
    return "CRITICAL";
  }

  if (
    Number.isFinite(temperature) &&
    temperature < Number(sensor.temperatureLowThreshold)
  ) {
    return "WARNING";
  }

  if (
    Number.isFinite(humidity) &&
    humidity > Number(sensor.humidityHighThreshold)
  ) {
    return "CRITICAL";
  }

  if (
    Number.isFinite(humidity) &&
    humidity < Number(sensor.humidityLowThreshold)
  ) {
    return "WARNING";
  }

  return "NORMAL";
};

const formatTime = (value?: string | Date) => {
  if (!value) {
    return "--";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "--";
  }

  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
};

const formatRelativeTime = (value?: string) => {
  if (!value) {
    return "--";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "--";
  }

  const diff = Math.max(0, Date.now() - date.getTime());

  const seconds = Math.floor(diff / 1000);

  if (seconds < 60) {
    return `${seconds}s ago`;
  }

  const minutes = Math.floor(seconds / 60);

  if (minutes < 60) {
    return `${minutes}m ago`;
  }

  const hours = Math.floor(minutes / 60);

  return `${hours}h ago`;
};

/* =========================================================
   COMPONENT
========================================================= */

const WMSDashboard = () => {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [sensors, setSensors] = useState<Sensor[]>([]);

  const [alerts, setAlerts] = useState<DashboardAlert[]>([]);
  const [activity, setActivity] = useState<ActivityItem[]>([]);

  const [currentTime, setCurrentTime] = useState(new Date());

  const [loading, setLoading] = useState(false);

  /* =========================================================
     LOAD REAL API DATA
  ========================================================= */

  const loadData = async () => {
    try {
      setLoading(true);

      const [warehouseRes, sensorRes] = await Promise.all([
        warehouseService.getWarehouses(),
        sensorService.getSensors(),
      ]);

      const warehouseData =
        warehouseRes?.data?.data ?? warehouseRes?.data ?? [];

      const sensorData = sensorRes?.data?.data ?? sensorRes?.data ?? [];

      setWarehouses(Array.isArray(warehouseData) ? warehouseData : []);

      setSensors(Array.isArray(sensorData) ? sensorData : []);
    } catch (error) {
      console.error("Dashboard API error:", error);
    } finally {
      setLoading(false);
    }
  };

  /* =========================================================
     INITIAL LOAD
  ========================================================= */

  useEffect(() => {
    loadData();

    const clockInterval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    /*
     * Keeping your existing refresh behavior.
     *
     * 3 seconds because your existing dashboard
     * already uses this interval.
     */
    const dataInterval = setInterval(() => {
      loadData();
    }, 3000);

    return () => {
      clearInterval(clockInterval);
      clearInterval(dataInterval);
    };
  }, []);

  /* =========================================================
     REAL SOCKET EVENTS
  ========================================================= */

  useEffect(() => {
    const handleSensorAlert = (payload: any) => {
      console.log("WMS sensor:alert:", payload);

      /*
       * Existing application socket event.
       *
       * We refresh actual sensor API data instead of
       * inventing sensor values from socket payload.
       */
      loadData();

      const warehouseName =
        payload?.warehouseName ||
        payload?.warehouse?.warehouseName ||
        "Warehouse";

      const alertType = String(
        payload?.alertType || payload?.type || payload?.eventType || "ALERT",
      ).toUpperCase();

      const isSOS =
        alertType.includes("SOS") ||
        String(payload?.message || "")
          .toUpperCase()
          .includes("SOS");

      const now = new Date().toISOString();

      const activityItem: ActivityItem = {
        id: `${Date.now()}-${Math.random()}`,
        type: isSOS ? "SOS" : "ALERT",
        message:
          payload?.message ||
          `${isSOS ? "SOS event" : "Sensor alert"} - ${warehouseName}`,
        createdAt: now,
      };

      setActivity((previous) => [activityItem, ...previous].slice(0, 10));

      /*
       * If the actual socket payload contains alert information,
       * show it immediately.
       */
      const socketAlert: DashboardAlert = {
        id: payload?._id || payload?.id || `${Date.now()}-${Math.random()}`,

        warehouseId: payload?.warehouseId || payload?.warehouse?._id,

        warehouseName,

        type: isSOS ? "SOS" : "TEMPERATURE",

        message: payload?.message || (isSOS ? "SOS Activated" : "Sensor alert"),

        value: payload?.currentValue ?? payload?.value,

        limit: payload?.limit ?? payload?.threshold,

        severity: isSOS ? "CRITICAL" : "HIGH",

        createdAt: now,
      };

      setAlerts((previous) => {
        const exists = previous.some((item) => item.id === socketAlert.id);

        if (exists) {
          return previous;
        }

        return [socketAlert, ...previous].slice(0, 10);
      });
    };

    const handleSensorUpdate = () => {
      loadData();
    };

    socket.on("sensor:alert", handleSensorAlert);

    socket.on("sensor:update", handleSensorUpdate);

    return () => {
      socket.off("sensor:alert", handleSensorAlert);
      socket.off("sensor:update", handleSensorUpdate);
    };
  }, []);

  /* =========================================================
     WAREHOUSE → SENSOR
  ========================================================= */

  const getWarehouseSensors = (warehouseId: string) => {
    return sensors.filter(
      (sensor) =>
        String(getWarehouseIdFromSensor(sensor)) === String(warehouseId),
    );
  };

  const getPrimarySensor = (warehouseId: string) => {
    return getWarehouseSensors(warehouseId)[0];
  };

  /* =========================================================
     DERIVED COUNTS
  ========================================================= */

  const totalWarehouses = warehouses.length;

  const totalSensors = sensors.length;

  const onlineSensors = sensors.filter((sensor) => sensor.isOnline).length;

  const offlineSensors = sensors.filter((sensor) => !sensor.isOnline).length;

  /* =========================================================
     DERIVE CURRENT SENSOR ALERTS
  ========================================================= */

  const derivedAlerts = useMemo<DashboardAlert[]>(() => {
    const result: DashboardAlert[] = [];

    sensors.forEach((sensor) => {
      const warehouseId = getWarehouseIdFromSensor(sensor);

      const warehouse = warehouses.find(
        (item) => String(item._id) === String(warehouseId),
      );

      const warehouseName = warehouse?.warehouseName || "Unknown Warehouse";

      /*
       * OFFLINE
       */

      if (!sensor.isOnline) {
        result.push({
          id: `offline-${sensor._id}`,

          warehouseId,

          warehouseName,

          type: "SENSOR_OFFLINE",

          message: "Sensor Offline",

          severity: "MEDIUM",

          createdAt: sensor.updatedAt || new Date().toISOString(),
        });

        return;
      }

      /*
       * TEMPERATURE HIGH
       */

      if (
        sensor.currentTemperature !== undefined &&
        sensor.temperatureHighThreshold !== undefined &&
        sensor.currentTemperature > sensor.temperatureHighThreshold
      ) {
        result.push({
          id: `temperature-high-${sensor._id}`,

          warehouseId,

          warehouseName,

          type: "TEMPERATURE",

          message: `Temperature: ${sensor.currentTemperature}°C (Limit: ${sensor.temperatureHighThreshold}°C)`,

          value: sensor.currentTemperature,

          limit: sensor.temperatureHighThreshold,

          severity: "HIGH",

          createdAt: sensor.updatedAt || new Date().toISOString(),
        });
      }

      /*
       * TEMPERATURE LOW
       */

      if (
        sensor.currentTemperature !== undefined &&
        sensor.temperatureLowThreshold !== undefined &&
        sensor.currentTemperature < sensor.temperatureLowThreshold
      ) {
        result.push({
          id: `temperature-low-${sensor._id}`,

          warehouseId,

          warehouseName,

          type: "TEMPERATURE",

          message: `Temperature: ${sensor.currentTemperature}°C (Limit: ${sensor.temperatureLowThreshold}°C)`,

          value: sensor.currentTemperature,

          limit: sensor.temperatureLowThreshold,

          severity: "HIGH",

          createdAt: sensor.updatedAt || new Date().toISOString(),
        });
      }

      /*
       * HUMIDITY HIGH
       */

      if (
        sensor.currentHumidity !== undefined &&
        sensor.humidityHighThreshold !== undefined &&
        sensor.currentHumidity > sensor.humidityHighThreshold
      ) {
        result.push({
          id: `humidity-high-${sensor._id}`,

          warehouseId,

          warehouseName,

          type: "HUMIDITY",

          message: `Humidity: ${sensor.currentHumidity}% (Limit: ${sensor.humidityHighThreshold}%)`,

          value: sensor.currentHumidity,

          limit: sensor.humidityHighThreshold,

          severity: "MEDIUM",

          createdAt: sensor.updatedAt || new Date().toISOString(),
        });
      }

      /*
       * HUMIDITY LOW
       */

      if (
        sensor.currentHumidity !== undefined &&
        sensor.humidityLowThreshold !== undefined &&
        sensor.currentHumidity < sensor.humidityLowThreshold
      ) {
        result.push({
          id: `humidity-low-${sensor._id}`,

          warehouseId,

          warehouseName,

          type: "HUMIDITY",

          message: `Humidity: ${sensor.currentHumidity}% (Limit: ${sensor.humidityLowThreshold}%)`,

          value: sensor.currentHumidity,

          limit: sensor.humidityLowThreshold,

          severity: "MEDIUM",

          createdAt: sensor.updatedAt || new Date().toISOString(),
        });
      }
    });

    return result;
  }, [sensors, warehouses]);

  /* =========================================================
     COMBINE SOCKET + REAL SENSOR ALERTS
  ========================================================= */

  const activeAlerts = useMemo(() => {
    const combined = [...alerts, ...derivedAlerts];

    const unique = new Map<string, DashboardAlert>();

    combined.forEach((alert) => {
      unique.set(alert.id, alert);
    });

    return Array.from(unique.values()).slice(0, 8);
  }, [alerts, derivedAlerts]);

  /* =========================================================
     ACTIVE SOS
  ========================================================= */

  const activeSOS = activeAlerts.filter((alert) => alert.type === "SOS");

  /* =========================================================
     WAREHOUSE STATUS
  ========================================================= */

  const getWarehouseStatus = (warehouseId: string) => {
    const warehouseSensors = getWarehouseSensors(warehouseId);

    if (warehouseSensors.length === 0) {
      return "NO_SENSOR";
    }

    const hasSOS = activeAlerts.some(
      (alert) =>
        alert.type === "SOS" &&
        String(alert.warehouseId) === String(warehouseId),
    );

    if (hasSOS) {
      return "SOS";
    }

    const hasCritical = warehouseSensors.some(
      (sensor) => getSensorStatus(sensor) === "CRITICAL",
    );

    if (hasCritical) {
      return "CRITICAL";
    }

    const hasOffline = warehouseSensors.some((sensor) => !sensor.isOnline);

    if (hasOffline) {
      return "OFFLINE";
    }

    const hasWarning = warehouseSensors.some(
      (sensor) => getSensorStatus(sensor) === "WARNING",
    );

    if (hasWarning) {
      return "WARNING";
    }

    return "NORMAL";
  };

  /* =========================================================
     STATUS UI
  ========================================================= */

  const statusConfig: Record<
    string,
    {
      label: string;
      color: string;
      background: string;
    }
  > = {
    NORMAL: {
      label: "Normal",
      color: "#22c55e",
      background: "rgba(34,197,94,0.12)",
    },

    CRITICAL: {
      label: "Temperature / Humidity Alert",
      color: "#ff4d4f",
      background: "rgba(255,77,79,0.12)",
    },

    WARNING: {
      label: "Warning",
      color: "#f59e0b",
      background: "rgba(245,158,11,0.12)",
    },

    OFFLINE: {
      label: "Sensor Offline",
      color: "#f59e0b",
      background: "rgba(245,158,11,0.12)",
    },

    SOS: {
      label: "SOS Active",
      color: "#ff4d4f",
      background: "rgba(255,77,79,0.15)",
    },

    NO_SENSOR: {
      label: "No Sensor Linked",
      color: "#94a3b8",
      background: "rgba(148,163,184,0.12)",
    },
  };

  /* =========================================================
     ADD SYSTEM ACTIVITY FROM CURRENT DATA
  ========================================================= */

  useEffect(() => {
    if (!sensors.length) {
      return;
    }

    const generatedActivity: ActivityItem[] = derivedAlerts
      .slice(0, 5)
      .map((alert) => ({
        id: `activity-${alert.id}`,
        type:
          alert.type === "SOS"
            ? "SOS"
            : alert.type === "SENSOR_OFFLINE"
              ? "SYSTEM"
              : "ALERT",
        message: `${alert.warehouseName} - ${alert.message}`,
        createdAt: alert.createdAt || new Date().toISOString(),
      }));

    setActivity((previous) => {
      const existingIds = new Set(previous.map((item) => item.id));

      const newItems = generatedActivity.filter(
        (item) => !existingIds.has(item.id),
      );

      return [...newItems, ...previous].slice(0, 10);
    });
  }, [derivedAlerts, sensors.length]);

  /* =========================================================
     COLORS
  ========================================================= */

  const colors = {
    background: "#071521",

    card: "#0c1b27",

    cardLight: "#102331",

    border: "rgba(148,163,184,0.13)",

    green: "#22c55e",

    cyan: "#06b6d4",

    red: "#ff4d4f",

    orange: "#f59e0b",

    text: "#ffffff",

    secondary: "#94a3b8",
  };

  /* =========================================================
     CARD STYLE
  ========================================================= */

  const cardSx = {
    background:
      "linear-gradient(145deg, rgba(14,32,45,0.98), rgba(8,22,32,0.98))",

    border: `1px solid ${colors.border}`,

    borderRadius: "14px",

    boxShadow: "0 12px 35px rgba(0,0,0,0.28)",

    backdropFilter: "blur(16px)",
  };

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <Box
      sx={{
        minHeight: "100vh",

        px: {
          xs: 1,
          md: 2,
        },

        py: 1.5,

        background:
          "radial-gradient(circle at 70% 0%, rgba(6,182,212,0.07), transparent 28%), #071521",

        color: "#fff",
      }}
    >
      {/* =====================================================
          HEADER
      ===================================================== */}

      <Stack
        direction={{
          xs: "column",
          md: "row",
        }}
        justifyContent="space-between"
        alignItems={{
          xs: "flex-start",
          md: "center",
        }}
        spacing={1}
        mb={1.5}
      >
        <Box>
          <Stack direction="row" spacing={1.2} alignItems="center">
            <Box
              sx={{
                width: 46,
                height: 46,

                borderRadius: "12px",

                display: "flex",
                alignItems: "center",
                justifyContent: "center",

                bgcolor: "rgba(34,197,94,0.10)",

                border: "1px solid rgba(34,197,94,0.22)",
              }}
            >
              <WarehouseIcon
                sx={{
                  color: "#22c55e",
                  fontSize: 27,
                }}
              />
            </Box>

            <Box>
              <Typography
                sx={{
                  color: "#fff",
                  fontSize: 25,
                  fontWeight: 700,
                  lineHeight: 1.1,
                }}
              >
                WMS Command Center
              </Typography>

              <Typography
                sx={{
                  color: "#8fa6b7",
                  fontSize: 12,
                  mt: 0.3,
                }}
              >
                Real-Time Warehouse Monitoring
              </Typography>
            </Box>
          </Stack>
        </Box>

        <Stack direction="row" spacing={1} alignItems="center">
          <Chip
            icon={
              <WifiTetheringIcon
                sx={{
                  color: "#22c55e !important",
                  fontSize: 16,
                }}
              />
            }
            label="LIVE"
            sx={{
              height: 30,

              bgcolor: "rgba(34,197,94,0.10)",

              color: "#22c55e",

              border: "1px solid rgba(34,197,94,0.22)",

              fontWeight: 700,
            }}
          />

          <IconButton
            onClick={loadData}
            disabled={loading}
            sx={{
              width: 36,
              height: 36,

              color: "#94a3b8",

              bgcolor: "rgba(255,255,255,0.035)",

              border: "1px solid rgba(255,255,255,0.07)",
            }}
          >
            <RefreshIcon fontSize="small" />
          </IconButton>

          <Box
            sx={{
              px: 1.5,
              py: 0.7,

              borderRadius: "9px",

              bgcolor: "rgba(255,255,255,0.025)",

              border: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            <Typography
              sx={{
                color: "#fff",
                fontSize: 14,
                fontWeight: 700,
              }}
            >
              {currentTime.toLocaleTimeString()}
            </Typography>

            <Typography
              sx={{
                color: "#64788a",
                fontSize: 10,
              }}
            >
              {currentTime.toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}
            </Typography>
          </Box>
        </Stack>
      </Stack>

      {/* =====================================================
          KPI CARDS
      ===================================================== */}

      <Grid container spacing={1.5} mb={1.5}>
        {[
          {
            title: "Total Warehouses",
            value: totalWarehouses,
            icon: <WarehouseIcon />,
            color: "#38bdf8",
            subtitle: `${totalWarehouses} configured`,
          },

          {
            title: "Total Sensors",
            value: totalSensors,
            icon: <SensorsIcon />,
            color: "#22c55e",
            subtitle: `${onlineSensors} online`,
          },

          {
            title: "Active Alerts",
            value: activeAlerts.length,
            icon: <NotificationsActiveIcon />,
            color: "#ff4d4f",
            subtitle: activeAlerts.length
              ? "Requires attention"
              : "No active alerts",
          },

          {
            title: "Active SOS",
            value: activeSOS.length,
            icon: <ShieldIcon />,
            color: "#f59e0b",
            subtitle: activeSOS.length ? "Immediate response" : "No active SOS",
          },

          {
            title: "Offline Sensors",
            value: offlineSensors,
            icon: <WifiOffIcon />,
            color: "#94a3b8",
            subtitle: offlineSensors
              ? "Check connectivity"
              : "All sensors online",
          },
        ].map((item) => (
          <Grid item xs={12} sm={6} md={2.4} key={item.title}>
            <Card
              sx={{
                ...cardSx,
                p: 1.4,
                minHeight: 104,

                transition: "transform .2s ease, border .2s ease",

                "&:hover": {
                  transform: "translateY(-3px)",

                  border: `1px solid ${item.color}50`,
                },
              }}
            >
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
              >
                <Box>
                  <Typography
                    sx={{
                      color: "#94a3b8",
                      fontSize: 11,
                    }}
                  >
                    {item.title}
                  </Typography>

                  <Typography
                    sx={{
                      color: "#fff",
                      fontSize: 29,
                      fontWeight: 700,
                      lineHeight: 1.15,
                      mt: 0.2,
                    }}
                  >
                    {item.value}
                  </Typography>

                  <Typography
                    sx={{
                      color: item.color,
                      fontSize: 10,
                      mt: 0.4,
                    }}
                  >
                    {item.subtitle}
                  </Typography>
                </Box>

                <Box
                  sx={{
                    width: 45,
                    height: 45,

                    borderRadius: "12px",

                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",

                    bgcolor: `${item.color}18`,

                    color: item.color,

                    border: `1px solid ${item.color}30`,
                  }}
                >
                  {item.icon}
                </Box>
              </Stack>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* =====================================================
          MAIN CONTENT
      ===================================================== */}

      <Grid container spacing={1.5} mb={1.5}>
        {/* ===================================================
            WAREHOUSE STATUS
        =================================================== */}

        <Grid item xs={12} lg={8}>
          <Card
            sx={{
              ...cardSx,
              p: 1.4,
            }}
          >
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              mb={1.2}
            >
              <Box>
                <Typography
                  sx={{
                    color: "#fff",
                    fontSize: 17,
                    fontWeight: 700,
                  }}
                >
                  Warehouse Status
                </Typography>

                <Typography
                  sx={{
                    color: "#708496",
                    fontSize: 11,
                    mt: 0.2,
                  }}
                >
                  Overview of all warehouses and their current status
                </Typography>
              </Box>

              <Button
                size="small"
                startIcon={<MapIcon />}
                sx={{
                  textTransform: "none",
                  color: "#8fa6b7",

                  bgcolor: "rgba(255,255,255,0.035)",

                  border: "1px solid rgba(255,255,255,0.07)",

                  borderRadius: "8px",
                }}
              >
                View Map
              </Button>
            </Stack>

            <Grid container spacing={1}>
              {warehouses.map((warehouse) => {
                const warehouseSensors = getWarehouseSensors(warehouse._id);

                const sensor = warehouseSensors[0];

                const status = getWarehouseStatus(warehouse._id);

                const config = statusConfig[status];

                return (
                  <Grid item xs={12} sm={6} md={4} key={warehouse._id}>
                    <Box
                      sx={{
                        p: 1.15,

                        minHeight: 126,

                        borderRadius: "11px",

                        background: "rgba(255,255,255,0.025)",

                        border: "1px solid rgba(148,163,184,0.09)",

                        transition: "all .2s ease",

                        "&:hover": {
                          border: `1px solid ${config.color}45`,

                          background: "rgba(255,255,255,0.04)",
                        },
                      }}
                    >
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="flex-start"
                      >
                        <Stack direction="row" spacing={1}>
                          <Box
                            sx={{
                              width: 35,
                              height: 35,

                              borderRadius: "9px",

                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",

                              bgcolor: `${config.color}15`,

                              color: config.color,
                            }}
                          >
                            <WarehouseIcon fontSize="small" />
                          </Box>

                          <Box>
                            <Typography
                              sx={{
                                color: "#fff",
                                fontSize: 13,
                                fontWeight: 700,
                              }}
                            >
                              {warehouse.warehouseName}
                            </Typography>

                            <Typography
                              sx={{
                                color: "#708496",
                                fontSize: 10,
                              }}
                            >
                              {warehouse.warehouseNumber}
                            </Typography>
                          </Box>
                        </Stack>

                        <Chip
                          label={config.label}
                          size="small"
                          sx={{
                            height: 21,

                            maxWidth: 145,

                            bgcolor: config.background,

                            color: config.color,

                            fontSize: 9,

                            fontWeight: 700,

                            "& .MuiChip-label": {
                              px: 0.8,
                            },
                          }}
                        />
                      </Stack>

                      <Divider
                        sx={{
                          my: 1,

                          borderColor: "rgba(255,255,255,0.05)",
                        }}
                      />

                      {sensor ? (
                        <Stack direction="row" justifyContent="space-between">
                          <Stack direction="row" spacing={1.2}>
                            <Stack
                              direction="row"
                              spacing={0.4}
                              alignItems="center"
                            >
                              <DeviceThermostatIcon
                                sx={{
                                  color: "#ef4444",
                                  fontSize: 15,
                                }}
                              />

                              <Typography
                                sx={{
                                  color: "#d7e0e7",
                                  fontSize: 11,
                                }}
                              >
                                {sensor.currentTemperature ?? "--"}
                                °C
                              </Typography>
                            </Stack>

                            <Stack
                              direction="row"
                              spacing={0.4}
                              alignItems="center"
                            >
                              <WaterDropIcon
                                sx={{
                                  color: "#38bdf8",
                                  fontSize: 15,
                                }}
                              />

                              <Typography
                                sx={{
                                  color: "#d7e0e7",
                                  fontSize: 11,
                                }}
                              >
                                {sensor.currentHumidity ?? "--"}%
                              </Typography>
                            </Stack>
                          </Stack>

                          <Typography
                            sx={{
                              color: "#708496",
                              fontSize: 9,
                            }}
                          >
                            {warehouseSensors.length} sensor
                            {warehouseSensors.length !== 1 ? "s" : ""}
                          </Typography>
                        </Stack>
                      ) : (
                        <Typography
                          sx={{
                            color: "#94a3b8",
                            fontSize: 10,
                          }}
                        >
                          No sensor linked
                        </Typography>
                      )}

                      <Typography
                        sx={{
                          color: "#607486",
                          fontSize: 9,
                          mt: 0.7,
                        }}
                      >
                        Last update:{" "}
                        {sensor?.updatedAt
                          ? formatRelativeTime(sensor.updatedAt)
                          : "--"}
                      </Typography>
                    </Box>
                  </Grid>
                );
              })}

              {warehouses.length === 0 && (
                <Grid item xs={12}>
                  <Box
                    sx={{
                      py: 6,
                      textAlign: "center",
                    }}
                  >
                    <WarehouseIcon
                      sx={{
                        fontSize: 45,
                        color: "#475569",
                      }}
                    />

                    <Typography
                      sx={{
                        color: "#64748b",
                        mt: 1,
                      }}
                    >
                      No warehouses found
                    </Typography>
                  </Box>
                </Grid>
              )}
            </Grid>
          </Card>
        </Grid>

        {/* ===================================================
            ACTIVE ALERTS
        =================================================== */}

        <Grid item xs={12} lg={4}>
          <Card
            sx={{
              ...cardSx,
              p: 1.4,
              height: "100%",
            }}
          >
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              mb={1.2}
            >
              <Box>
                <Typography
                  sx={{
                    color: "#fff",
                    fontSize: 17,
                    fontWeight: 700,
                  }}
                >
                  Active Alerts
                </Typography>

                <Typography
                  sx={{
                    color: "#708496",
                    fontSize: 11,
                  }}
                >
                  Latest alerts requiring attention
                </Typography>
              </Box>

              <Chip
                label={activeAlerts.length}
                size="small"
                sx={{
                  bgcolor: "rgba(255,77,79,0.12)",
                  color: "#ff4d4f",
                  fontWeight: 700,
                }}
              />
            </Stack>

            <Stack spacing={0.8}>
              {activeAlerts.slice(0, 5).map((alert) => {
                const alertColor =
                  alert.type === "SOS"
                    ? "#ff4d4f"
                    : alert.severity === "MEDIUM"
                      ? "#f59e0b"
                      : "#ff4d4f";

                let icon = <WarningAmberIcon />;

                if (alert.type === "TEMPERATURE") {
                  icon = <DeviceThermostatIcon />;
                }

                if (alert.type === "HUMIDITY") {
                  icon = <WaterDropIcon />;
                }

                if (alert.type === "SOS") {
                  icon = <ShieldIcon />;
                }

                if (alert.type === "SENSOR_OFFLINE") {
                  icon = <WifiOffIcon />;
                }

                return (
                  <Box
                    key={alert.id}
                    sx={{
                      p: 1,

                      borderRadius: "9px",

                      background: `${alertColor}0D`,

                      borderLeft: `3px solid ${alertColor}`,

                      borderTop: "1px solid rgba(255,255,255,0.04)",

                      borderRight: "1px solid rgba(255,255,255,0.04)",

                      borderBottom: "1px solid rgba(255,255,255,0.04)",
                    }}
                  >
                    <Stack direction="row" spacing={1}>
                      <Box
                        sx={{
                          width: 31,
                          height: 31,

                          flexShrink: 0,

                          borderRadius: "8px",

                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",

                          color: alertColor,

                          bgcolor: `${alertColor}15`,
                        }}
                      >
                        {icon}
                      </Box>

                      <Box
                        sx={{
                          minWidth: 0,
                          flex: 1,
                        }}
                      >
                        <Stack
                          direction="row"
                          justifyContent="space-between"
                          gap={1}
                        >
                          <Typography
                            sx={{
                              color: "#fff",
                              fontSize: 11,
                              fontWeight: 700,

                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {alert.warehouseName} -{" "}
                            {alert.type === "SENSOR_OFFLINE"
                              ? "Sensor Offline"
                              : alert.type === "SOS"
                                ? "SOS Activated"
                                : alert.type === "TEMPERATURE"
                                  ? "Temperature Alert"
                                  : "Humidity Alert"}
                          </Typography>

                          <Typography
                            sx={{
                              color: "#708496",
                              fontSize: 9,
                              whiteSpace: "nowrap",
                            }}
                          >
                            {formatRelativeTime(alert.createdAt)}
                          </Typography>
                        </Stack>

                        <Typography
                          sx={{
                            color: "#94a3b8",
                            fontSize: 9.5,
                            mt: 0.3,

                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {alert.message}
                        </Typography>

                        <Chip
                          label={alert.severity}
                          size="small"
                          sx={{
                            mt: 0.5,
                            height: 17,

                            bgcolor: `${alertColor}18`,

                            color: alertColor,

                            fontSize: 8,
                            fontWeight: 700,

                            "& .MuiChip-label": {
                              px: 0.7,
                            },
                          }}
                        />
                      </Box>
                    </Stack>
                  </Box>
                );
              })}

              {activeAlerts.length === 0 && (
                <Box
                  sx={{
                    py: 5,
                    textAlign: "center",
                  }}
                >
                  <CheckCircleIcon
                    sx={{
                      fontSize: 42,
                      color: "#22c55e",
                    }}
                  />

                  <Typography
                    sx={{
                      color: "#22c55e",
                      fontSize: 13,
                      fontWeight: 700,
                      mt: 1,
                    }}
                  >
                    No Active Alerts
                  </Typography>

                  <Typography
                    sx={{
                      color: "#607486",
                      fontSize: 10,
                      mt: 0.4,
                    }}
                  >
                    All monitored values are within configured limits.
                  </Typography>
                </Box>
              )}
            </Stack>

            {activeAlerts.length > 5 && (
              <Button
                fullWidth
                endIcon={<ArrowForwardIcon />}
                sx={{
                  mt: 1,

                  textTransform: "none",

                  color: "#8fa6b7",

                  fontSize: 11,

                  justifyContent: "space-between",

                  border: "1px solid rgba(255,255,255,0.06)",
                }}
              >
                View All Alerts
              </Button>
            )}
          </Card>
        </Grid>
      </Grid>

      {/* =====================================================
          LIVE ACTIVITY
      ===================================================== */}

      <Card
        sx={{
          ...cardSx,
          p: 1.4,
        }}
      >
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          mb={1}
        >
          <Box>
            <Stack direction="row" spacing={0.8} alignItems="center">
              <Box
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  bgcolor: "#22c55e",
                  boxShadow: "0 0 10px rgba(34,197,94,.8)",
                }}
              />

              <Typography
                sx={{
                  color: "#fff",
                  fontSize: 17,
                  fontWeight: 700,
                }}
              >
                Live Activity
              </Typography>
            </Stack>

            <Typography
              sx={{
                color: "#708496",
                fontSize: 11,
                mt: 0.2,
              }}
            >
              Real-time system activity and events
            </Typography>
          </Box>

          <Chip
            icon={
              <AccessTimeIcon
                sx={{
                  color: "#8fa6b7 !important",
                  fontSize: 15,
                }}
              />
            }
            label={formatTime(currentTime)}
            size="small"
            sx={{
              bgcolor: "rgba(255,255,255,0.035)",
              color: "#8fa6b7",
              border: "1px solid rgba(255,255,255,0.06)",
            }}
          />
        </Stack>

        <Stack>
          {activity.slice(0, 6).map((item, index) => {
            const isSOS = item.type === "SOS";

            const isSystem = item.type === "SYSTEM";

            const color = isSOS ? "#ff4d4f" : isSystem ? "#f59e0b" : "#38bdf8";

            return (
              <Box
                key={item.id}
                sx={{
                  display: "flex",
                  alignItems: "center",

                  minHeight: 42,

                  borderBottom:
                    index < Math.min(activity.length, 6) - 1
                      ? "1px solid rgba(255,255,255,0.035)"
                      : "none",
                }}
              >
                <Box
                  sx={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    bgcolor: color,
                    boxShadow: `0 0 7px ${color}`,
                    mr: 1.2,
                  }}
                />

                <Typography
                  sx={{
                    color: "#708496",
                    fontSize: 10,
                    width: 75,
                    flexShrink: 0,
                  }}
                >
                  {formatTime(item.createdAt)}
                </Typography>

                <Box
                  sx={{
                    width: 28,
                    height: 28,

                    borderRadius: "7px",

                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",

                    color,

                    bgcolor: `${color}12`,

                    mr: 1,
                  }}
                >
                  {isSOS ? (
                    <ShieldIcon
                      sx={{
                        fontSize: 16,
                      }}
                    />
                  ) : isSystem ? (
                    <WifiOffIcon
                      sx={{
                        fontSize: 16,
                      }}
                    />
                  ) : (
                    <WarningAmberIcon
                      sx={{
                        fontSize: 16,
                      }}
                    />
                  )}
                </Box>

                <Typography
                  sx={{
                    color: "#d8e1e8",
                    fontSize: 11,
                    flex: 1,

                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {item.message}
                </Typography>

                <Chip
                  label={item.type}
                  size="small"
                  sx={{
                    height: 19,

                    bgcolor: `${color}15`,

                    color,

                    fontSize: 8,

                    fontWeight: 700,

                    "& .MuiChip-label": {
                      px: 0.8,
                    },
                  }}
                />
              </Box>
            );
          })}

          {activity.length === 0 && (
            <Box
              sx={{
                py: 3,
                textAlign: "center",
              }}
            >
              <Typography
                sx={{
                  color: "#64788a",
                  fontSize: 11,
                }}
              >
                Waiting for live activity...
              </Typography>
            </Box>
          )}
        </Stack>
      </Card>
    </Box>
  );
};

export default WMSDashboard;
