import { useEffect, useMemo, useState } from "react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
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
  TextField,
} from "@mui/material";

import { warehouseService } from "../services/warehouse.service";
import { sensorService } from "../services/sensor.service";
import { sensorHistoryService } from "../services/sensor-history.service";

import {
  BarChart as BarChartIcon,
  Search as SearchIcon,
  Thermostat as ThermostatIcon,
  WaterDrop as WaterDropIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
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
  _id: string;
  sensorName: string;
  sensorNumber: string;

  warehouseId:
    | string
    | {
        _id: string;
        warehouseName: string;
        warehouseNumber: string;
      };

  temperatureHighThreshold: number;
  temperatureLowThreshold: number;
  humidityHighThreshold: number;
  humidityLowThreshold: number;
}

interface Warehouse {
  _id: string;
  warehouseName: string;
  warehouseNumber: string;
}

interface HistoryRecord {
  id: string;
  dateTime: string;
  sensorId: string;
  sensorName: string;
  sensorNumber: string;
  temperature: number;
  humidity: number;
  status: string;
}

interface AnalyticsData {
  summary: {
    totalRecords: number;

    minTemperature: number;
    maxTemperature: number;
    avgTemperature: number;

    minHumidity: number;
    maxHumidity: number;
    avgHumidity: number;

    temperatureAboveLimit: number;
    temperatureBelowLimit: number;

    humidityAboveLimit: number;
    humidityBelowLimit: number;
  };

  timeline: {
    id?: string;
    _id?: string;
    sensorId: string;
    sensorName?: string;
    temperature: number;
    humidity: number;
    createdAt: string;
  }[];

  comparison: {
    sensorId: string;
    sensorName: string;
    sensorNumber: string;

    minTemperature: number;
    maxTemperature: number;
    avgTemperature: number;

    minHumidity: number;
    maxHumidity: number;
    avgHumidity: number;

    totalRecords: number;
  }[];

  records: HistoryRecord[];

  pagination: {
    page: number;
    limit: number;
    totalRecords: number;
    totalPages: number;
  };
}

/* =========================================================
   COMPONENT
========================================================= */

const HistoryAnalysisScreen = () => {
  /* =========================================================
     STATES
  ========================================================= */

  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);

  const [sensors, setSensors] = useState<Sensor[]>([]);

  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);

  const [selectedWarehouse, setSelectedWarehouse] = useState("");

  const [selectedSensor, setSelectedSensor] = useState("all");

  const [activeParameter, setActiveParameter] = useState<
    "temperature" | "humidity"
  >("temperature");

  const [page, setPage] = useState(1);

  const [rowsPerPage, setRowsPerPage] = useState(50);

  const [loading, setLoading] = useState(false);

  const getDateString = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const getDefaultDateRange = () => {
    const today = new Date();

    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);

    return {
      from: getDateString(yesterday),
      to: getDateString(today),
    };
  };

  const defaultDateRange = getDefaultDateRange();

  const [fromDate, setFromDate] = useState(defaultDateRange.from);
  const [toDate, setToDate] = useState(defaultDateRange.to);

  /* =========================================================
     SUMMARY VALUES
  ========================================================= */

  const avgTemperature = analytics?.summary?.avgTemperature ?? 0;

  const maxTemperature = analytics?.summary?.maxTemperature ?? 0;

  const minTemperature = analytics?.summary?.minTemperature ?? 0;

  const avgHumidity = analytics?.summary?.avgHumidity ?? 0;

  const maxHumidity = analytics?.summary?.maxHumidity ?? 0;

  const minHumidity = analytics?.summary?.minHumidity ?? 0;

  /* =========================================================
     MAPPED SENSORS
  ========================================================= */

  const mappedSensors = useMemo(() => {
    if (!selectedWarehouse) {
      return [];
    }

    return sensors.filter((sensor) => {
      const warehouseId =
        typeof sensor.warehouseId === "string"
          ? sensor.warehouseId
          : sensor.warehouseId?._id;

      return String(warehouseId) === String(selectedWarehouse);
    });
  }, [sensors, selectedWarehouse]);

  /* =========================================================
     SELECTED SENSOR DATA
  ========================================================= */

  const selectedSensorData = useMemo(() => {
    if (selectedSensor === "all") {
      return mappedSensors;
    }

    return mappedSensors.filter(
      (sensor) => String(sensor._id) === String(selectedSensor),
    );
  }, [selectedSensor, mappedSensors]);

  /* =========================================================
     THRESHOLDS
  ========================================================= */

  const thresholdSensor = selectedSensorData[0];

  const temperatureHigh = thresholdSensor?.temperatureHighThreshold ?? 30;

  const temperatureLow = thresholdSensor?.temperatureLowThreshold ?? 20;

  const humidityHigh = thresholdSensor?.humidityHighThreshold ?? 70;

  const humidityLow = thresholdSensor?.humidityLowThreshold ?? 30;

  /* =========================================================
     DATE VALIDATION
  ========================================================= */

  const invalidDateRange = !fromDate || !toDate || fromDate > toDate;

  /* =========================================================
     CHART DATA
  ========================================================= */

  const chartData = useMemo(() => {
    if (!analytics?.timeline) {
      return [];
    }

    return analytics.timeline.map((item) => {
      const date = new Date(item.createdAt);

      return {
        time: date.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),

        dateTime: date.toLocaleString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),

        date: date.toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
        }),

        temperature: Number(item.temperature ?? 0),

        humidity: Number(item.humidity ?? 0),
      };
    });
  }, [analytics]);

  /* =========================================================
     INITIAL WAREHOUSE + SENSOR LOAD
  ========================================================= */

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        setLoading(true);

        /* -----------------------------------------------
           LOAD WAREHOUSES
        ------------------------------------------------ */

        const warehouseResponse = await warehouseService.getWarehouses();

        console.log("WAREHOUSE API RESPONSE:", warehouseResponse);

        const warehouseData =
          warehouseResponse?.data?.data ?? warehouseResponse?.data ?? [];

        console.log("WAREHOUSE DATA:", warehouseData);

        if (Array.isArray(warehouseData)) {
          setWarehouses(warehouseData);

          if (warehouseData.length > 0) {
            setSelectedWarehouse(warehouseData[0]._id);
          }
        } else {
          setWarehouses([]);
        }

        /* -----------------------------------------------
           LOAD SENSORS
        ------------------------------------------------ */

        const sensorResponse = await sensorService.getSensors();

        console.log("SENSOR API RESPONSE:", sensorResponse);

        const sensorData =
          sensorResponse?.data?.data ?? sensorResponse?.data ?? [];

        console.log("SENSOR DATA:", sensorData);

        if (Array.isArray(sensorData)) {
          setSensors(sensorData);
        } else {
          setSensors([]);
        }
      } catch (error) {
        console.error("Failed to load warehouse/sensor data:", error);

        setWarehouses([]);
        setSensors([]);
      } finally {
        setLoading(false);
      }
    };

    loadInitialData();
  }, []);

  /* =========================================================
     LOAD ANALYTICS
  ========================================================= */
  const downloadPDF = async () => {
    try {
      setLoading(true);

      const pdf = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: "a4",
      });

      const warehouseName =
        warehouses.find(
          (warehouse) => String(warehouse._id) === String(selectedWarehouse),
        )?.warehouseName || "Warehouse";

      const sensorName =
        selectedSensor === "all"
          ? "All Sensors"
          : selectedSensorData[0]?.sensorName || "Sensor";

      // PDF Header
      pdf.setFontSize(18);
      pdf.text("WMS - History & Analysis Report", 14, 15);

      pdf.setFontSize(10);
      pdf.text(`Warehouse: ${warehouseName}`, 14, 23);
      pdf.text(`Sensor: ${sensorName}`, 14, 29);
      pdf.text(`From: ${fromDate}`, 14, 35);
      pdf.text(`To: ${toDate}`, 14, 41);

      // Summary
      pdf.setFontSize(13);
      pdf.text("Environmental Summary", 14, 52);

      pdf.setFontSize(10);

      pdf.text(`Avg Temperature: ${avgTemperature.toFixed(1)} °C`, 14, 60);

      pdf.text(`Max Temperature: ${maxTemperature.toFixed(1)} °C`, 75, 60);

      pdf.text(`Min Temperature: ${minTemperature.toFixed(1)} °C`, 140, 60);

      pdf.text(`Avg Humidity: ${avgHumidity.toFixed(1)} %`, 14, 68);

      pdf.text(`Max Humidity: ${maxHumidity.toFixed(1)} %`, 75, 68);

      pdf.text(`Min Humidity: ${minHumidity.toFixed(1)} %`, 140, 68);

      // Current visible chart
      const chartElement = document.querySelector(
        ".recharts-wrapper",
      ) as HTMLElement | null;

      if (chartElement) {
        const canvas = await html2canvas(chartElement, {
          backgroundColor: "#071512",
          scale: 2,
        });

        const imageData = canvas.toDataURL("image/png");

        const chartWidth = 270;
        const chartHeight = (canvas.height * chartWidth) / canvas.width;

        pdf.setFontSize(13);
        pdf.text(
          `${activeParameter === "temperature" ? "Temperature" : "Humidity"} Trend`,
          14,
          82,
        );

        pdf.addImage(imageData, "PNG", 14, 87, chartWidth, chartHeight);
      }

      // Historical records
      pdf.addPage();

      pdf.setFontSize(15);
      pdf.text("Historical Records", 14, 15);

      pdf.setFontSize(9);

      let y = 25;

      pdf.text("Date & Time", 14, y);
      pdf.text("Sensor", 65, y);
      pdf.text("Temperature", 125, y);
      pdf.text("Humidity", 170, y);
      pdf.text("Status", 215, y);

      y += 7;

      pdf.line(14, y, 280, y);

      y += 7;

      const records = analytics?.records ?? [];

      for (const record of records) {
        if (y > 190) {
          pdf.addPage();

          y = 15;

          pdf.setFontSize(9);

          pdf.text("Date & Time", 14, y);
          pdf.text("Sensor", 65, y);
          pdf.text("Temperature", 125, y);
          pdf.text("Humidity", 170, y);
          pdf.text("Status", 215, y);

          y += 10;
        }

        pdf.text(new Date(record.dateTime).toLocaleString(), 14, y);

        pdf.text(String(record.sensorName || "").substring(0, 28), 65, y);

        pdf.text(`${record.temperature} °C`, 125, y);

        pdf.text(`${record.humidity} %`, 170, y);

        pdf.text(record.status, 215, y);

        y += 6;
      }

      const safeWarehouseName = warehouseName.replace(/[^a-zA-Z0-9-_]/g, "_");

      const safeSensorName = sensorName.replace(/[^a-zA-Z0-9-_]/g, "_");

      pdf.save(
        `WMS_History_${safeWarehouseName}_${safeSensorName}_${fromDate}_to_${toDate}.pdf`,
      );
    } catch (error) {
      console.error("PDF generation failed:", error);
    } finally {
      setLoading(false);
    }
  };
  const loadAnalytics = async (pageOverride = page) => {
    if (!selectedWarehouse) {
      console.log("Analytics skipped: warehouse not selected");
      return;
    }

    if (invalidDateRange) {
      console.log("Analytics skipped: invalid date range");
      return;
    }

    try {
      setLoading(true);

      console.log("ANALYTICS REQUEST:", {
        warehouseId: selectedWarehouse,
        sensorId: selectedSensor !== "all" ? selectedSensor : undefined,
        from: fromDate,
        to: toDate,
        page: pageOverride,
        limit: rowsPerPage,
      });

      const response = await sensorHistoryService.getAnalytics({
        warehouseId: selectedWarehouse,

        sensorId: selectedSensor !== "all" ? selectedSensor : undefined,

        from: fromDate,

        to: toDate,

        page: pageOverride,

        limit: rowsPerPage,
      });

      console.log("ANALYTICS API RESPONSE:", response);

      /*
       * api.get() already returns response.data.
       *
       * Expected:
       *
       * {
       *   success: true,
       *   data: {...}
       * }
       */

      const analyticsData = response?.data ?? null;

      console.log("ANALYTICS DATA:", analyticsData);

      setAnalytics(analyticsData);
    } catch (error) {
      console.error("Failed to load sensor analytics:", error);

      setAnalytics(null);
    } finally {
      setLoading(false);
    }
  };

  /* =========================================================
     INITIAL ANALYTICS LOAD
  ========================================================= */

  useEffect(() => {
    if (!selectedWarehouse) {
      return;
    }

    loadAnalytics(1);

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedWarehouse]);

  /* =========================================================
     WAREHOUSE CHANGE
  ========================================================= */

  const handleWarehouseChange = (warehouseId: string) => {
    setSelectedWarehouse(warehouseId);

    setSelectedSensor("all");

    setPage(1);
  };

  /* =========================================================
     SENSOR CHANGE
  ========================================================= */

  const handleSensorChange = (sensorId: string) => {
    setSelectedSensor(sensorId);

    setPage(1);

    /*
     * Load immediately for sensor change.
     */
    setTimeout(() => {
      loadAnalytics(1);
    }, 0);
  };

  /* =========================================================
     PAGINATION
  ========================================================= */

  const paginatedRecords = analytics?.records ?? [];

  const totalPages = analytics?.pagination?.totalPages ?? 0;

  const totalRecords = analytics?.pagination?.totalRecords ?? 0;

  /* =========================================================
     COLORS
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

  /* =========================================================
     CARD STYLE
  ========================================================= */

  const cardSx = {
    borderRadius: "14px",

    border: `1px solid ${colors.border}`,

    background: colors.card,

    backdropFilter: "blur(16px)",

    boxShadow: "0 10px 30px rgba(0,0,0,0.30)",
  };

  /* =========================================================
     TABLE CELL STYLE
  ========================================================= */

  const tableCellSx = {
    color: "#cbd5d1",

    borderBottom: "1px solid rgba(255,255,255,0.04)",

    fontSize: 11,
  };

  /* =========================================================
     RETURN
  ========================================================= */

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
          LOADING
      ===================================================== */}

      {loading && (
        <LinearProgress
          sx={{
            position: "fixed",

            top: 0,

            left: 0,

            right: 0,

            zIndex: 9999,
          }}
        />
      )}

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

          <Grid item xs={12} md={3}>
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
              displayEmpty
              onChange={(e) => handleWarehouseChange(String(e.target.value))}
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
                <MenuItem key={warehouse._id} value={warehouse._id}>
                  {warehouse.warehouseName}
                </MenuItem>
              ))}
            </Select>
          </Grid>

          {/* SENSOR */}

          <Grid item xs={12} md={3}>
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
              onChange={(e) => handleSensorChange(String(e.target.value))}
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
              <MenuItem value="all">
                All Sensors ({mappedSensors.length})
              </MenuItem>

              {mappedSensors.map((sensor) => (
                <MenuItem key={sensor._id} value={sensor._id}>
                  {sensor.sensorName}
                </MenuItem>
              ))}
            </Select>
          </Grid>

          {/* DATE */}

          {/* DATE RANGE */}

          <Grid item xs={12} md={6}>
            <Typography
              sx={{
                color: "#a1a1aa",
                fontSize: 12,
                mb: 0.6,
              }}
            >
              Date Range
            </Typography>

            <Stack direction="row" spacing={1} alignItems="center">
              {/* FROM DATE */}

              <TextField
                type="date"
                size="small"
                value={fromDate}
                onChange={(e) => {
                  setFromDate(e.target.value);
                  setPage(1);
                }}
                sx={{
                  flex: 1,
                  minWidth: 0,

                  "& .MuiInputBase-input": {
                    color: "#fff",
                    fontSize: 12,
                  },

                  "& .MuiOutlinedInput-notchedOutline": {
                    borderColor: "rgba(120,180,90,0.16)",
                  },

                  "&:hover .MuiOutlinedInput-notchedOutline": {
                    borderColor: "rgba(132,204,22,0.35)",
                  },

                  "& input::-webkit-calendar-picker-indicator": {
                    filter: "invert(1)",
                    cursor: "pointer",
                  },
                }}
              />

              {/* TO DATE */}

              <TextField
                type="date"
                size="small"
                value={toDate}
                onChange={(e) => {
                  setToDate(e.target.value);
                  setPage(1);
                }}
                inputProps={{
                  min: fromDate,
                }}
                sx={{
                  flex: 1,
                  minWidth: 0,

                  "& .MuiInputBase-input": {
                    color: "#fff",
                    fontSize: 12,
                  },

                  "& .MuiOutlinedInput-notchedOutline": {
                    borderColor: "rgba(120,180,90,0.16)",
                  },

                  "&:hover .MuiOutlinedInput-notchedOutline": {
                    borderColor: "rgba(132,204,22,0.35)",
                  },

                  "& input::-webkit-calendar-picker-indicator": {
                    filter: "invert(1)",
                    cursor: "pointer",
                  },
                }}
              />

              {/* APPLY */}

              <Button
                variant="contained"
                startIcon={<SearchIcon />}
                disabled={!selectedWarehouse || invalidDateRange || loading}
                sx={{
                  height: 40,
                  minWidth: 105,
                  px: 2,

                  textTransform: "none",
                  fontWeight: 700,
                  borderRadius: "8px",

                  bgcolor: colors.greenBright,
                  color: "#06120d",

                  flexShrink: 0,

                  "&:hover": {
                    bgcolor: "#16a34a",
                  },
                }}
                onClick={() => {
                  setPage(1);
                  loadAnalytics(1);
                }}
              >
                Apply
              </Button>

              {/* DOWNLOAD PDF */}

              <Button
                variant="outlined"
                disabled={
                  !selectedWarehouse ||
                  invalidDateRange ||
                  loading ||
                  !analytics
                }
                sx={{
                  height: 40,
                  minWidth: 125,
                  px: 1.8,

                  textTransform: "none",
                  fontWeight: 700,
                  borderRadius: "8px",

                  borderColor: "rgba(132,204,22,0.35)",
                  color: "#84cc16",

                  whiteSpace: "nowrap",
                  flexShrink: 0,

                  "&:hover": {
                    borderColor: "#84cc16",
                    bgcolor: "rgba(132,204,22,0.08)",
                  },
                }}
                onClick={downloadPDF}
              >
                Download PDF
              </Button>
            </Stack>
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

            value: `${avgTemperature.toFixed(1)} °C`,

            icon: <ThermostatIcon />,

            color: colors.temperature,
          },

          {
            title: "Max Temperature",

            value: `${maxTemperature.toFixed(1)} °C`,

            icon: <ThermostatIcon />,

            color: colors.temperatureYellow,
          },

          {
            title: "Min Temperature",

            value: `${minTemperature.toFixed(1)} °C`,

            icon: <ThermostatIcon />,

            color: colors.humidity,
          },

          {
            title: "Avg Humidity",

            value: `${avgHumidity.toFixed(1)} %`,

            icon: <WaterDropIcon />,

            color: colors.greenBright,
          },

          {
            title: "Max Humidity",

            value: `${maxHumidity.toFixed(1)} %`,

            icon: <WaterDropIcon />,

            color: colors.humidity,
          },

          {
            title: "Min Humidity",

            value: `${minHumidity.toFixed(1)} %`,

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
                </Box>
              </Stack>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={1.5} mb={1.8}>
        {/* GRAPH */}

        <Grid item xs={12} md={12}>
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
                    dataKey="dateTime"
                    tick={{
                      fill: "#8b9b94",
                      fontSize: 10,
                    }}
                    axisLine={{
                      stroke: "rgba(255,255,255,0.1)",
                    }}
                    tickLine={false}
                    tickMargin={8}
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
                    labelStyle={{
                      color: "#fff",
                      fontWeight: 700,
                    }}
                    labelFormatter={(_, payload) => {
                      return payload?.[0]?.payload?.dateTime || "";
                    }}
                    formatter={(value) =>
                      activeParameter === "temperature"
                        ? [`${Number(value ?? 0).toFixed(1)} °C`, "Temperature"]
                        : [`${Number(value ?? 0).toFixed(1)} %`, "Humidity"]
                    }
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

        {/* EXCEPTIONS */}
      </Grid>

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
              {fromDate
                ? new Date(`${fromDate}T00:00:00`).toLocaleDateString("en-GB")
                : "--"}{" "}
              →{" "}
              {toDate
                ? new Date(`${toDate}T00:00:00`).toLocaleDateString("en-GB")
                : "--"}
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
                    "Records",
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
                {(analytics?.comparison ?? []).map((row) => (
                  <TableRow
                    key={row.sensorId}
                    sx={{
                      "&:hover": {
                        bgcolor: "rgba(132,204,22,0.03)",
                      },
                    }}
                  >
                    <TableCell
                      sx={{
                        color: "#fff",

                        borderBottom: "1px solid rgba(255,255,255,0.04)",

                        fontSize: 11,
                      }}
                    >
                      {row.sensorName}
                    </TableCell>

                    <TableCell sx={tableCellSx}>
                      {Number(row.avgTemperature ?? 0).toFixed(1)}
                    </TableCell>

                    <TableCell sx={tableCellSx}>
                      {Number(row.maxTemperature ?? 0).toFixed(1)}
                    </TableCell>

                    <TableCell sx={tableCellSx}>
                      {Number(row.minTemperature ?? 0).toFixed(1)}
                    </TableCell>

                    <TableCell sx={tableCellSx}>
                      {Number(row.avgHumidity ?? 0).toFixed(1)}
                    </TableCell>

                    <TableCell sx={tableCellSx}>
                      {Number(row.maxHumidity ?? 0).toFixed(1)}
                    </TableCell>

                    <TableCell sx={tableCellSx}>
                      {Number(row.minHumidity ?? 0).toFixed(1)}
                    </TableCell>

                    <TableCell
                      sx={{
                        borderBottom: "1px solid rgba(255,255,255,0.04)",
                      }}
                    >
                      <Chip
                        label={row.totalRecords ?? 0}
                        size="small"
                        sx={{
                          height: 22,

                          minWidth: 32,

                          bgcolor: "rgba(132,204,22,0.15)",

                          color: "#84cc16",

                          fontSize: 10,

                          fontWeight: 700,
                        }}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      )}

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
                : selectedSensorData[0]?.sensorName || "Sensor"}
            </Typography>
          </Box>

          <Select
            size="small"
            value={rowsPerPage}
            onChange={(e) => {
              const newLimit = Number(e.target.value);

              setRowsPerPage(newLimit);

              setPage(1);

              setTimeout(() => {
                loadAnalytics(1);
              }, 0);
            }}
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
              {paginatedRecords.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    align="center"
                    sx={{
                      color: "#7f8c86",

                      borderBottom: "none",

                      py: 5,

                      fontSize: 12,
                    }}
                  >
                    No historical records found for the selected filters.
                  </TableCell>
                </TableRow>
              ) : (
                paginatedRecords.map((record) => {
                  const status = record.status;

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
                        {new Date(record.dateTime).toLocaleString()}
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
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* ===================================================
            PAGINATION
        =================================================== */}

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
              disabled={page === 1 || totalPages === 0 || loading}
              onClick={() => {
                const newPage = Math.max(page - 1, 1);

                setPage(newPage);

                loadAnalytics(newPage);
              }}
              sx={{
                color: "#8fbf7f",

                bgcolor: "rgba(255,255,255,0.03)",
              }}
            >
              <ChevronLeftIcon fontSize="small" />
            </IconButton>

            {Array.from(
              {
                length: Math.min(totalPages, 5),
              },
              (_, index) => index + 1,
            ).map((number) => (
              <Button
                key={number}
                size="small"
                disabled={loading}
                onClick={() => {
                  setPage(number);

                  loadAnalytics(number);
                }}
                sx={{
                  minWidth: 30,

                  height: 30,

                  color: page === number ? "#06120d" : "#9ca3af",

                  bgcolor:
                    page === number
                      ? colors.greenBright
                      : "rgba(255,255,255,0.03)",

                  borderRadius: "6px",
                }}
              >
                {number}
              </Button>
            ))}

            <IconButton
              size="small"
              disabled={page >= totalPages || totalPages === 0 || loading}
              onClick={() => {
                const newPage = Math.min(page + 1, totalPages);

                setPage(newPage);

                loadAnalytics(newPage);
              }}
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
            Showing {totalRecords > 0 ? (page - 1) * rowsPerPage + 1 : 0} -{" "}
            {Math.min(page * rowsPerPage, totalRecords)} of {totalRecords}{" "}
            records
          </Typography>
        </Stack>
      </Card>
    </Box>
  );
};

export default HistoryAnalysisScreen;
