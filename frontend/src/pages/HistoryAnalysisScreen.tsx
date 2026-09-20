import { useMemo, useState } from "react";

import {
  Box,
  Card,
  Chip,
  Grid,
  MenuItem,
  Select,
  Stack,
  Typography,
  Button,
  LinearProgress,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";

import {
  BarChart as BarChartIcon,
  Search as SearchIcon,
  Thermostat as ThermostatIcon,
  WaterDrop as WaterDropIcon,
  CalendarMonth as CalendarMonthIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  Storage as StorageIcon,
} from "@mui/icons-material";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from "recharts";

/* =========================================================
   TYPES
========================================================= */

interface Sensor {
  id: string;
  sensorName: string;
  sensorNumber: string;
  warehouseId: string;
  temperatureHighThreshold: number;
  temperatureLowThreshold: number;
  humidityHighThreshold: number;
  humidityLowThreshold: number;
  reportingInterval: number;
}

interface Warehouse {
  id: string;
  warehouseName: string;
  warehouseNumber: string;
}

interface HistoryRecord {
  id: string;
  dateTime: string;
  sensorId: string;
  sensorName: string;
  temperature: number;
  humidity: number;
}

/* =========================================================
   MOCK DATA
   Replace this with your APIs later
========================================================= */

const warehouses: Warehouse[] = [
  {
    id: "w1",
    warehouseName: "Ammunition Warehouse A",
    warehouseNumber: "WH-A-001",
  },
  {
    id: "w2",
    warehouseName: "Ammunition Warehouse B",
    warehouseNumber: "WH-B-001",
  },
];

const sensors: Sensor[] = [
  {
    id: "s1",
    sensorName: "Sensor 01",
    sensorNumber: "TH-001",
    warehouseId: "w1",
    temperatureHighThreshold: 30,
    temperatureLowThreshold: 20,
    humidityHighThreshold: 70,
    humidityLowThreshold: 30,
    reportingInterval: 10,
  },
  {
    id: "s2",
    sensorName: "Sensor 02",
    sensorNumber: "TH-002",
    warehouseId: "w1",
    temperatureHighThreshold: 30,
    temperatureLowThreshold: 20,
    humidityHighThreshold: 70,
    humidityLowThreshold: 30,
    reportingInterval: 10,
  },
  {
    id: "s3",
    sensorName: "Sensor 03",
    sensorNumber: "TH-003",
    warehouseId: "w1",
    temperatureHighThreshold: 30,
    temperatureLowThreshold: 20,
    humidityHighThreshold: 70,
    humidityLowThreshold: 30,
    reportingInterval: 10,
  },
  {
    id: "s4",
    sensorName: "Sensor 04",
    sensorNumber: "TH-004",
    warehouseId: "w1",
    temperatureHighThreshold: 30,
    temperatureLowThreshold: 20,
    humidityHighThreshold: 70,
    humidityLowThreshold: 30,
    reportingInterval: 10,
  },
];

const chartData = [
  { time: "00:00", temperature: 24.2, humidity: 52 },
  { time: "01:00", temperature: 24.6, humidity: 53 },
  { time: "02:00", temperature: 23.7, humidity: 55 },
  { time: "03:00", temperature: 22.8, humidity: 56 },
  { time: "04:00", temperature: 21.8, humidity: 57 },
  { time: "05:00", temperature: 22.5, humidity: 55 },
  { time: "06:00", temperature: 23.4, humidity: 54 },
  { time: "07:00", temperature: 23.8, humidity: 53 },
  { time: "08:00", temperature: 22.9, humidity: 54 },
  { time: "09:00", temperature: 24.6, humidity: 55 },
  { time: "10:00", temperature: 26.1, humidity: 57 },
  { time: "11:00", temperature: 27.3, humidity: 59 },
  { time: "12:00", temperature: 28.1, humidity: 61 },
  { time: "13:00", temperature: 28.7, humidity: 63 },
  { time: "14:00", temperature: 29.2, humidity: 65 },
  { time: "15:00", temperature: 30.1, humidity: 68 },
  { time: "16:00", temperature: 32.8, humidity: 72 },
  { time: "17:00", temperature: 30.4, humidity: 70 },
  { time: "18:00", temperature: 28.7, humidity: 66 },
  { time: "19:00", temperature: 27.8, humidity: 64 },
  { time: "20:00", temperature: 27.4, humidity: 61 },
  { time: "21:00", temperature: 27.1, humidity: 59 },
  { time: "22:00", temperature: 26.3, humidity: 57 },
  { time: "23:00", temperature: 25.4, humidity: 55 },
  { time: "00:00", temperature: 24.7, humidity: 54 },
];

const historyRecords: HistoryRecord[] = [
  {
    id: "1",
    dateTime: "19 Sep 2026, 10:00",
    sensorId: "s1",
    sensorName: "Sensor 01",
    temperature: 26.4,
    humidity: 54,
  },
  {
    id: "2",
    dateTime: "19 Sep 2026, 10:10",
    sensorId: "s1",
    sensorName: "Sensor 01",
    temperature: 26.7,
    humidity: 55,
  },
  {
    id: "3",
    dateTime: "19 Sep 2026, 10:20",
    sensorId: "s1",
    sensorName: "Sensor 01",
    temperature: 27.1,
    humidity: 56,
  },
  {
    id: "4",
    dateTime: "19 Sep 2026, 10:30",
    sensorId: "s2",
    sensorName: "Sensor 02",
    temperature: 28.3,
    humidity: 60,
  },
  {
    id: "5",
    dateTime: "19 Sep 2026, 10:40",
    sensorId: "s2",
    sensorName: "Sensor 02",
    temperature: 28.8,
    humidity: 61,
  },
];

/* =========================================================
   COMPONENT
========================================================= */

const HistoryAnalysisScreen = () => {
  const [selectedWarehouse, setSelectedWarehouse] = useState("w1");

  const [selectedSensor, setSelectedSensor] = useState("all");

  const [activeParameter, setActiveParameter] = useState<
    "temperature" | "humidity"
  >("temperature");

  const [page, setPage] = useState(1);

  const rowsPerPage = 5;

  /* =========================================================
     MAPPED SENSORS

     Warehouse mapping is the source of truth.
  ========================================================= */

  const mappedSensors = useMemo(() => {
    return sensors.filter((sensor) => sensor.warehouseId === selectedWarehouse);
  }, [selectedWarehouse]);

  /* =========================================================
     SELECTED SENSOR
  ========================================================= */

  const selectedSensorData = useMemo(() => {
    if (selectedSensor === "all") {
      return mappedSensors;
    }

    return mappedSensors.filter((sensor) => sensor.id === selectedSensor);
  }, [selectedSensor, mappedSensors]);

  /* =========================================================
     THRESHOLDS

     Since mapped sensors normally have the same configuration,
     we use the first selected sensor.

     Later this can be handled per sensor.
  ========================================================= */

  const thresholdSensor = selectedSensorData[0];

  const temperatureHigh = thresholdSensor?.temperatureHighThreshold ?? 30;

  const temperatureLow = thresholdSensor?.temperatureLowThreshold ?? 20;

  const humidityHigh = thresholdSensor?.humidityHighThreshold ?? 70;

  const humidityLow = thresholdSensor?.humidityLowThreshold ?? 30;

  /* =========================================================
     SUMMARY VALUES
  ========================================================= */

  const avgTemperature = 27.4;

  const maxTemperature = 32.8;

  const minTemperature = 22.1;

  const avgHumidity = 58;

  const maxHumidity = 74;

  const minHumidity = 41;

  /* =========================================================
     DATA AVAILABILITY

     10 min interval
     24 hours = 144 expected records
  ========================================================= */

  const reportingInterval = thresholdSensor?.reportingInterval ?? 10;

  const expectedRecords = Math.floor((24 * 60) / reportingInterval);

  const receivedRecords = 141;

  const availability =
    expectedRecords > 0 ? (receivedRecords / expectedRecords) * 100 : 0;

  const missingRecords = Math.max(expectedRecords - receivedRecords, 0);

  /* =========================================================
     SENSOR CHANGE
  ========================================================= */

  const handleWarehouseChange = (warehouseId: string) => {
    setSelectedWarehouse(warehouseId);

    // Reset sensor because previous sensor may not belong
    // to the newly selected warehouse.
    setSelectedSensor("all");

    setPage(1);
  };

  /* =========================================================
     STATUS
  ========================================================= */

  const getStatus = (record: HistoryRecord) => {
    if (
      record.temperature > temperatureHigh ||
      record.temperature < temperatureLow ||
      record.humidity > humidityHigh ||
      record.humidity < humidityLow
    ) {
      return "Alert";
    }

    return "Normal";
  };

  /* =========================================================
     PAGINATION
  ========================================================= */

  const paginatedRecords = historyRecords.slice(
    (page - 1) * rowsPerPage,
    page * rowsPerPage,
  );

  const totalPages = 29;

  /* =========================================================
     STYLES
  ========================================================= */

  const colors = {
    background: "#071512",
    card: "linear-gradient(145deg, rgba(18,36,29,0.96), rgba(9,24,20,0.96))",
    cardSolid: "#0d211b",
    border: "rgba(120,180,90,0.15)",
    green: "#84cc16",
    greenBright: "#22c55e",
    text: "#ffffff",
    secondary: "#a1a1aa",
    temperature: "#ef4444",
    temperatureYellow: "#eab308",
    humidity: "#38bdf8",
    blue: "#06b6d4",
    warning: "#f59e0b",
  };

  const cardSx = {
    borderRadius: "14px",
    border: `1px solid ${colors.border}`,
    background: colors.card,
    backdropFilter: "blur(16px)",
    boxShadow: "0 10px 30px rgba(0,0,0,0.30)",
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        px: 2,
        pt: 1,
        pb: 3,

        background:
          "radial-gradient(circle at 70% 0%, rgba(34,197,94,0.08), transparent 30%), #071512",

        color: "#fff",
      }}
    >
      {/* =====================================================
          HEADER
      ===================================================== */}

      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: "14px",

              display: "flex",
              alignItems: "center",
              justifyContent: "center",

              background: "rgba(132,204,22,0.12)",

              border: "1px solid rgba(132,204,22,0.25)",

              color: colors.green,
            }}
          >
            <BarChartIcon />
          </Box>

          <Box>
            <Typography
              sx={{
                color: "#fff",
                fontSize: 28,
                fontWeight: 700,
                lineHeight: 1.1,
              }}
            >
              History & Analysis
            </Typography>

            <Typography
              sx={{
                color: "#8fbf7f",
                mt: 0.5,
                fontSize: 13,
              }}
            >
              View and analyze temperature and humidity data for your
              warehouses.
            </Typography>
          </Box>
        </Stack>
      </Stack>

      {/* =====================================================
          FILTERS
      ===================================================== */}

      <Card
        sx={{
          ...cardSx,
          p: 1.5,
          mb: 1.8,
        }}
      >
        <Grid container spacing={1.5} alignItems="end">
          {/* WAREHOUSE */}

          <Grid item xs={12} md={4}>
            <Typography
              sx={{
                color: "#a1a1aa",
                fontSize: 12,
                mb: 0.6,
              }}
            >
              Warehouse
            </Typography>

            <Select
              fullWidth
              size="small"
              value={selectedWarehouse}
              onChange={(e) => handleWarehouseChange(e.target.value)}
              sx={{
                color: "#fff",

                background: "rgba(255,255,255,0.025)",

                borderRadius: "8px",

                "& .MuiOutlinedInput-notchedOutline": {
                  borderColor: "rgba(120,180,90,0.16)",
                },

                "&:hover .MuiOutlinedInput-notchedOutline": {
                  borderColor: "rgba(132,204,22,0.35)",
                },

                "& .MuiSvgIcon-root": {
                  color: "#8fbf7f",
                },
              }}
              MenuProps={{
                PaperProps: {
                  sx: {
                    background: "#10251e",
                    color: "#fff",
                  },
                },
              }}
            >
              {warehouses.map((warehouse) => (
                <MenuItem key={warehouse.id} value={warehouse.id}>
                  {warehouse.warehouseName}
                </MenuItem>
              ))}
            </Select>
          </Grid>

          {/* SENSOR */}

          <Grid item xs={12} md={4}>
            <Typography
              sx={{
                color: "#a1a1aa",
                fontSize: 12,
                mb: 0.6,
              }}
            >
              Sensor
            </Typography>

            <Select
              fullWidth
              size="small"
              value={selectedSensor}
              onChange={(e) => {
                setSelectedSensor(e.target.value);
                setPage(1);
              }}
              sx={{
                color: "#fff",

                background: "rgba(255,255,255,0.025)",

                borderRadius: "8px",

                "& .MuiOutlinedInput-notchedOutline": {
                  borderColor: "rgba(120,180,90,0.16)",
                },

                "& .MuiSvgIcon-root": {
                  color: "#8fbf7f",
                },
              }}
              MenuProps={{
                PaperProps: {
                  sx: {
                    background: "#10251e",
                    color: "#fff",
                  },
                },
              }}
            >
              <MenuItem value="all">
                All Sensors ({mappedSensors.length})
              </MenuItem>

              {mappedSensors.map((sensor) => (
                <MenuItem key={sensor.id} value={sensor.id}>
                  {sensor.sensorName}
                </MenuItem>
              ))}
            </Select>
          </Grid>

          {/* DATE */}

          <Grid item xs={12} md={3}>
            <Typography
              sx={{
                color: "#a1a1aa",
                fontSize: 12,
                mb: 0.6,
              }}
            >
              Date Range
            </Typography>

            <Box
              sx={{
                height: 40,
                px: 1.5,

                display: "flex",
                alignItems: "center",

                borderRadius: "8px",

                border: "1px solid rgba(120,180,90,0.16)",

                background: "rgba(255,255,255,0.025)",
              }}
            >
              <CalendarMonthIcon
                sx={{
                  color: "#8fbf7f",
                  fontSize: 18,
                  mr: 1,
                }}
              />

              <Typography
                sx={{
                  fontSize: 13,
                  color: "#fff",
                }}
              >
                19 Sep 2026&nbsp;&nbsp;→&nbsp;&nbsp; 20 Sep 2026
              </Typography>
            </Box>
          </Grid>

          {/* APPLY */}

          <Grid item xs={12} md={1}>
            <Button
              fullWidth
              variant="contained"
              startIcon={<SearchIcon />}
              sx={{
                height: 40,

                textTransform: "none",

                fontWeight: 700,

                borderRadius: "8px",

                bgcolor: colors.greenBright,

                color: "#06120d",

                "&:hover": {
                  bgcolor: "#16a34a",
                },
              }}
              onClick={() => {
                setPage(1);
              }}
            >
              Apply
            </Button>
          </Grid>
        </Grid>
      </Card>

      {/* =====================================================
          KPI CARDS
      ===================================================== */}

      <Grid container spacing={1.5} mb={1.8}>
        {[
          {
            title: "Avg Temperature",
            value: `${avgTemperature} °C`,
            icon: <ThermostatIcon />,
            color: colors.temperature,
          },
          {
            title: "Max Temperature",
            value: `${maxTemperature} °C`,
            subtitle: "19 Sep, 14:20",
            icon: <ThermostatIcon />,
            color: colors.temperatureYellow,
          },
          {
            title: "Min Temperature",
            value: `${minTemperature} °C`,
            subtitle: "19 Sep, 05:10",
            icon: <ThermostatIcon />,
            color: colors.humidity,
          },
          {
            title: "Avg Humidity",
            value: `${avgHumidity} %`,
            icon: <WaterDropIcon />,
            color: colors.greenBright,
          },
          {
            title: "Max Humidity",
            value: `${maxHumidity} %`,
            subtitle: "19 Sep, 16:40",
            icon: <WaterDropIcon />,
            color: colors.humidity,
          },
          {
            title: "Min Humidity",
            value: `${minHumidity} %`,
            subtitle: "20 Sep, 03:20",
            icon: <WaterDropIcon />,
            color: colors.humidity,
          },
        ].map((item) => (
          <Grid item xs={12} sm={6} md={2} key={item.title}>
            <Card
              sx={{
                ...cardSx,
                p: 1.4,
                minHeight: 92,
              }}
            >
              <Stack direction="row" spacing={1.2} alignItems="center">
                <Box
                  sx={{
                    width: 42,
                    height: 42,

                    flexShrink: 0,

                    borderRadius: "10px",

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

                <Box>
                  <Typography
                    sx={{
                      color: "#a1a1aa",
                      fontSize: 12,
                    }}
                  >
                    {item.title}
                  </Typography>

                  <Typography
                    sx={{
                      color: "#fff",
                      fontSize: 21,
                      fontWeight: 700,
                      lineHeight: 1.3,
                    }}
                  >
                    {item.value}
                  </Typography>

                  {item.subtitle && (
                    <Typography
                      sx={{
                        color: "#8fbf7f",
                        fontSize: 10,
                      }}
                    >
                      {item.subtitle}
                    </Typography>
                  )}
                </Box>
              </Stack>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* =====================================================
          GRAPH + EXCEPTIONS
      ===================================================== */}

      <Grid container spacing={1.5} mb={1.8}>
        {/* GRAPH */}

        <Grid item xs={12} md={9}>
          <Card
            sx={{
              ...cardSx,
              height: 365,
              p: 1.8,
            }}
          >
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              mb={1}
            >
              <Typography
                sx={{
                  color: "#fff",
                  fontSize: 17,
                  fontWeight: 700,
                }}
              >
                {activeParameter === "temperature"
                  ? "Temperature Trend"
                  : "Humidity Trend"}
              </Typography>

              <Stack direction="row" spacing={0.5}>
                <Button
                  size="small"
                  onClick={() => setActiveParameter("temperature")}
                  sx={{
                    textTransform: "none",
                    minWidth: 95,
                    borderRadius: "7px",

                    bgcolor:
                      activeParameter === "temperature"
                        ? colors.greenBright
                        : "rgba(255,255,255,0.03)",

                    color:
                      activeParameter === "temperature" ? "#06120d" : "#a1a1aa",

                    "&:hover": {
                      bgcolor:
                        activeParameter === "temperature"
                          ? "#16a34a"
                          : "rgba(255,255,255,0.07)",
                    },
                  }}
                >
                  Temperature
                </Button>

                <Button
                  size="small"
                  onClick={() => setActiveParameter("humidity")}
                  sx={{
                    textTransform: "none",
                    minWidth: 80,
                    borderRadius: "7px",

                    bgcolor:
                      activeParameter === "humidity"
                        ? colors.greenBright
                        : "rgba(255,255,255,0.03)",

                    color:
                      activeParameter === "humidity" ? "#06120d" : "#a1a1aa",
                  }}
                >
                  Humidity
                </Button>
              </Stack>
            </Stack>

            <Box
              sx={{
                width: "100%",
                height: 295,
              }}
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid
                    stroke="rgba(255,255,255,0.05)"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="time"
                    tick={{
                      fill: "#8b9b94",
                      fontSize: 11,
                    }}
                    axisLine={{
                      stroke: "rgba(255,255,255,0.1)",
                    }}
                    tickLine={false}
                  />

                  <YAxis
                    tick={{
                      fill: "#8b9b94",
                      fontSize: 11,
                    }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <Tooltip
                    contentStyle={{
                      background: "#10251e",
                      border: "1px solid rgba(132,204,22,0.25)",
                      borderRadius: 8,
                      color: "#fff",
                    }}
                  />

                  {activeParameter === "temperature" ? (
                    <>
                      <ReferenceLine
                        y={temperatureHigh}
                        stroke="#ef4444"
                        strokeDasharray="6 5"
                      />

                      <ReferenceLine
                        y={temperatureLow}
                        stroke="#22c55e"
                        strokeDasharray="6 5"
                      />

                      <Line
                        type="monotone"
                        dataKey="temperature"
                        stroke="#84cc16"
                        strokeWidth={2.5}
                        dot={{
                          r: 2.5,
                          fill: "#84cc16",
                        }}
                        activeDot={{
                          r: 5,
                        }}
                      />
                    </>
                  ) : (
                    <>
                      <ReferenceLine
                        y={humidityHigh}
                        stroke="#ef4444"
                        strokeDasharray="6 5"
                      />

                      <ReferenceLine
                        y={humidityLow}
                        stroke="#22c55e"
                        strokeDasharray="6 5"
                      />

                      <Line
                        type="monotone"
                        dataKey="humidity"
                        stroke="#38bdf8"
                        strokeWidth={2.5}
                        dot={{
                          r: 2.5,
                          fill: "#38bdf8",
                        }}
                        activeDot={{
                          r: 5,
                        }}
                      />
                    </>
                  )}
                </LineChart>
              </ResponsiveContainer>
            </Box>
          </Card>
        </Grid>

        {/* RIGHT PANEL */}

        <Grid item xs={12} md={3}>
          <Stack spacing={1.5}>
            {/* EXCEPTIONS */}

            <Card
              sx={{
                ...cardSx,
                p: 1.6,
              }}
            >
              <Typography
                sx={{
                  color: "#fff",
                  fontSize: 16,
                  fontWeight: 700,
                  mb: 1.5,
                }}
              >
                Environmental Exceptions
              </Typography>

              {/* TEMP */}

              <Stack direction="row" spacing={1} mb={1.5}>
                <Box
                  sx={{
                    width: 38,
                    height: 38,
                    borderRadius: "9px",

                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",

                    bgcolor: "rgba(239,68,68,0.12)",

                    color: "#ef4444",
                  }}
                >
                  <ThermostatIcon fontSize="small" />
                </Box>

                <Box sx={{ flex: 1 }}>
                  <Typography
                    sx={{
                      color: "#fff",
                      fontSize: 13,
                      fontWeight: 600,
                    }}
                  >
                    Temperature
                  </Typography>

                  <Typography
                    sx={{
                      color: "#9ca3af",
                      fontSize: 11,
                    }}
                  >
                    Above Upper Limit
                  </Typography>

                  <Typography
                    sx={{
                      color: "#fff",
                      fontSize: 11,
                    }}
                  >
                    6 times
                  </Typography>

                  <Typography
                    sx={{
                      color: "#9ca3af",
                      fontSize: 11,
                    }}
                  >
                    Below Lower Limit
                  </Typography>

                  <Typography
                    sx={{
                      color: "#fff",
                      fontSize: 11,
                    }}
                  >
                    1 time
                  </Typography>
                </Box>
              </Stack>

              {/* HUMIDITY */}

              <Stack direction="row" spacing={1}>
                <Box
                  sx={{
                    width: 38,
                    height: 38,
                    borderRadius: "9px",

                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",

                    bgcolor: "rgba(56,189,248,0.12)",

                    color: "#38bdf8",
                  }}
                >
                  <WaterDropIcon fontSize="small" />
                </Box>

                <Box>
                  <Typography
                    sx={{
                      color: "#fff",
                      fontSize: 13,
                      fontWeight: 600,
                    }}
                  >
                    Humidity
                  </Typography>

                  <Typography
                    sx={{
                      color: "#9ca3af",
                      fontSize: 11,
                    }}
                  >
                    Above Upper Limit
                  </Typography>

                  <Typography
                    sx={{
                      color: "#fff",
                      fontSize: 11,
                    }}
                  >
                    4 times
                  </Typography>

                  <Typography
                    sx={{
                      color: "#9ca3af",
                      fontSize: 11,
                    }}
                  >
                    Below Lower Limit
                  </Typography>

                  <Typography
                    sx={{
                      color: "#fff",
                      fontSize: 11,
                    }}
                  >
                    0 times
                  </Typography>
                </Box>
              </Stack>
            </Card>

            {/* DATA RECEIVED */}

            <Card
              sx={{
                ...cardSx,
                p: 1.5,
              }}
            >
              <Stack direction="row" spacing={1} alignItems="center" mb={1}>
                <Box
                  sx={{
                    width: 35,
                    height: 35,
                    borderRadius: "8px",

                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",

                    bgcolor: "rgba(34,197,94,0.12)",

                    color: "#22c55e",
                  }}
                >
                  <StorageIcon fontSize="small" />
                </Box>

                <Box>
                  <Typography
                    sx={{
                      color: "#fff",
                      fontSize: 13,
                    }}
                  >
                    Data Received
                  </Typography>

                  <Typography
                    sx={{
                      color: "#fff",
                      fontWeight: 700,
                      fontSize: 18,
                    }}
                  >
                    {receivedRecords} / {expectedRecords}
                  </Typography>
                </Box>

                <Typography
                  sx={{
                    ml: "auto",
                    color: "#fff",
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  {availability.toFixed(1)}%
                </Typography>
              </Stack>

              <LinearProgress
                variant="determinate"
                value={availability}
                sx={{
                  height: 6,
                  borderRadius: 10,

                  bgcolor: "rgba(255,255,255,0.07)",

                  "& .MuiLinearProgress-bar": {
                    bgcolor: "#22c55e",
                    borderRadius: 10,
                  },
                }}
              />

              <Typography
                sx={{
                  mt: 0.7,
                  color: "#7f8c86",
                  fontSize: 10,
                }}
              >
                {missingRecords} missing records in selected period
              </Typography>
            </Card>
          </Stack>
        </Grid>
      </Grid>

      {/* =====================================================
          SENSOR COMPARISON
      ===================================================== */}

      {selectedSensor === "all" && (
        <Card
          sx={{
            ...cardSx,
            mb: 1.8,
            overflow: "hidden",
          }}
        >
          <Box sx={{ p: 1.5 }}>
            <Typography
              sx={{
                color: "#fff",
                fontSize: 16,
                fontWeight: 700,
              }}
            >
              Sensor Comparison
            </Typography>

            <Typography
              sx={{
                color: "#7f8c86",
                fontSize: 11,
                mt: 0.3,
              }}
            >
              19 Sep 2026 → 20 Sep 2026
            </Typography>
          </Box>

          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow
                  sx={{
                    bgcolor: "rgba(255,255,255,0.025)",
                  }}
                >
                  {[
                    "Sensor",
                    "Avg Temperature (°C)",
                    "Max Temperature (°C)",
                    "Min Temperature (°C)",
                    "Avg Humidity (%)",
                    "Max Humidity (%)",
                    "Min Humidity (%)",
                    "Alerts",
                  ].map((heading) => (
                    <TableCell
                      key={heading}
                      sx={{
                        color: "#8faaa0",
                        borderBottom: "1px solid rgba(255,255,255,0.06)",
                        fontSize: 11,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {heading}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>

              <TableBody>
                {[
                  ["Sensor 01", "26.8", "31.2", "22.4", "56", "72", "44", "4"],
                  ["Sensor 02", "28.1", "32.8", "23.1", "61", "74", "48", "3"],
                  ["Sensor 03", "25.9", "28.5", "21.8", "52", "68", "41", "1"],
                  ["Sensor 04", "27.4", "30.1", "22.6", "58", "70", "45", "2"],
                ].map((row) => (
                  <TableRow
                    key={row[0]}
                    sx={{
                      "&:hover": {
                        bgcolor: "rgba(132,204,22,0.03)",
                      },
                    }}
                  >
                    {row.map((value, index) => (
                      <TableCell
                        key={index}
                        sx={{
                          color: index === 0 ? "#fff" : "#cbd5d1",

                          borderBottom: "1px solid rgba(255,255,255,0.04)",

                          fontSize: 11,
                        }}
                      >
                        {index === 7 ? (
                          <Chip
                            label={value}
                            size="small"
                            sx={{
                              height: 22,
                              minWidth: 32,

                              bgcolor: "rgba(239,68,68,0.18)",

                              color: "#ff6b6b",

                              fontSize: 10,
                              fontWeight: 700,
                            }}
                          />
                        ) : (
                          value
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      )}

      {/* =====================================================
          HISTORICAL RECORDS
      ===================================================== */}

      <Card
        sx={{
          ...cardSx,
          overflow: "hidden",
        }}
      >
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          sx={{ p: 1.5 }}
        >
          <Box>
            <Typography
              sx={{
                color: "#fff",
                fontSize: 16,
                fontWeight: 700,
              }}
            >
              Historical Records
            </Typography>

            <Typography
              sx={{
                color: "#7f8c86",
                fontSize: 11,
                mt: 0.2,
              }}
            >
              {selectedSensor === "all"
                ? "All Sensors"
                : selectedSensorData[0]?.sensorName}
            </Typography>
          </Box>

          <Select
            size="small"
            value={rowsPerPage}
            sx={{
              color: "#fff",

              height: 32,

              fontSize: 11,

              "& .MuiOutlinedInput-notchedOutline": {
                borderColor: "rgba(120,180,90,0.15)",
              },

              "& .MuiSvgIcon-root": {
                color: "#8fbf7f",
              },
            }}
          >
            <MenuItem value={5}>5 per page</MenuItem>
            <MenuItem value={10}>10 per page</MenuItem>
            <MenuItem value={25}>25 per page</MenuItem>
            <MenuItem value={50}>50 per page</MenuItem>
          </Select>
        </Stack>

        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow
                sx={{
                  bgcolor: "rgba(255,255,255,0.025)",
                }}
              >
                <TableCell
                  sx={{
                    width: 50,
                    borderBottom: "1px solid rgba(255,255,255,0.06)",
                  }}
                />

                {[
                  "Date & Time",
                  "Sensor",
                  "Temperature (°C)",
                  "Humidity (%)",
                  "Status",
                ].map((heading) => (
                  <TableCell
                    key={heading}
                    sx={{
                      color: "#8faaa0",
                      borderBottom: "1px solid rgba(255,255,255,0.06)",
                      fontSize: 11,
                    }}
                  >
                    {heading}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {paginatedRecords.map((record) => {
                const status = getStatus(record);

                return (
                  <TableRow
                    key={record.id}
                    sx={{
                      "&:hover": {
                        bgcolor: "rgba(132,204,22,0.03)",
                      },
                    }}
                  >
                    <TableCell
                      sx={{
                        borderBottom: "1px solid rgba(255,255,255,0.04)",
                      }}
                    >
                      <Box
                        sx={{
                          width: 14,
                          height: 14,

                          borderRadius: "3px",

                          border: "1px solid rgba(255,255,255,0.25)",
                        }}
                      />
                    </TableCell>

                    <TableCell
                      sx={{
                        color: "#cbd5d1",
                        fontSize: 11,
                        borderBottom: "1px solid rgba(255,255,255,0.04)",
                      }}
                    >
                      {record.dateTime}
                    </TableCell>

                    <TableCell
                      sx={{
                        color: "#fff",
                        fontSize: 11,
                        borderBottom: "1px solid rgba(255,255,255,0.04)",
                      }}
                    >
                      {record.sensorName}
                    </TableCell>

                    <TableCell
                      sx={{
                        color: "#cbd5d1",
                        fontSize: 11,
                        borderBottom: "1px solid rgba(255,255,255,0.04)",
                      }}
                    >
                      {record.temperature}
                    </TableCell>

                    <TableCell
                      sx={{
                        color: "#cbd5d1",
                        fontSize: 11,
                        borderBottom: "1px solid rgba(255,255,255,0.04)",
                      }}
                    >
                      {record.humidity}
                    </TableCell>

                    <TableCell
                      sx={{
                        borderBottom: "1px solid rgba(255,255,255,0.04)",
                      }}
                    >
                      <Chip
                        label={status}
                        size="small"
                        sx={{
                          height: 22,

                          bgcolor:
                            status === "Normal"
                              ? "rgba(34,197,94,0.15)"
                              : "rgba(239,68,68,0.15)",

                          color: status === "Normal" ? "#22c55e" : "#ef4444",

                          border:
                            status === "Normal"
                              ? "1px solid rgba(34,197,94,0.25)"
                              : "1px solid rgba(239,68,68,0.25)",

                          fontSize: 10,
                          fontWeight: 700,
                        }}
                      />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>

        {/* PAGINATION */}

        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          sx={{
            px: 1.5,
            py: 1.2,
          }}
        >
          <Stack direction="row" spacing={0.5}>
            <IconButton
              size="small"
              disabled={page === 1}
              onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
              sx={{
                color: "#8fbf7f",
                bgcolor: "rgba(255,255,255,0.03)",
              }}
            >
              <ChevronLeftIcon fontSize="small" />
            </IconButton>

            {[1, 2, 3, 4, 5].map((number) => (
              <Button
                key={number}
                size="small"
                onClick={() => setPage(number)}
                sx={{
                  minWidth: 30,
                  height: 30,

                  color: page === number ? "#06120d" : "#9ca3af",

                  bgcolor:
                    page === number
                      ? colors.greenBright
                      : "rgba(255,255,255,0.03)",

                  borderRadius: "6px",

                  "&:hover": {
                    bgcolor:
                      page === number ? "#16a34a" : "rgba(255,255,255,0.07)",
                  },
                }}
              >
                {number}
              </Button>
            ))}

            <Button
              size="small"
              sx={{
                minWidth: 30,
                height: 30,
                color: "#9ca3af",
              }}
            >
              ...
            </Button>

            <Button
              size="small"
              onClick={() => setPage(29)}
              sx={{
                minWidth: 30,
                height: 30,
                color: page === 29 ? "#06120d" : "#9ca3af",
                bgcolor:
                  page === 29 ? colors.greenBright : "rgba(255,255,255,0.03)",
              }}
            >
              29
            </Button>

            <IconButton
              size="small"
              disabled={page === totalPages}
              onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
              sx={{
                color: "#8fbf7f",
                bgcolor: "rgba(255,255,255,0.03)",
              }}
            >
              <ChevronRightIcon fontSize="small" />
            </IconButton>
          </Stack>

          <Typography
            sx={{
              color: "#7f8c86",
              fontSize: 11,
            }}
          >
            Showing 1 - 50 of 1,421 records
          </Typography>
        </Stack>
      </Card>
    </Box>
  );
};

export default HistoryAnalysisScreen;
