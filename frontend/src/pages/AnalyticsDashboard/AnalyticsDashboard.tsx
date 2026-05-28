import { useEffect, useState } from 'react'

import {
  Box,
  Card,
  Grid,
  Stack,
  Typography,
  TextField,
  Button,
  MenuItem,
  Divider,
} from '@mui/material'

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  AreaChart,
  Area,
} from 'recharts'

import AnalyticsIcon from '@mui/icons-material/Analytics'
import DeviceThermostatIcon from '@mui/icons-material/DeviceThermostat'
import WaterDropIcon from '@mui/icons-material/WaterDrop'

import axios from 'axios'

import { sensorService } from '../../services/sensor.service'

const AnalyticsDashboard = () => {
  const [sensors, setSensors] = useState<any[]>([])

  const [selectedSensor, setSelectedSensor] =
    useState('')

  const [fromDate, setFromDate] =
    useState('')

  const [toDate, setToDate] = useState('')

  const [analytics, setAnalytics] =
    useState<any>(null)

  const loadSensors = async () => {
    try {
      const res =
        await sensorService.getSensors()

      setSensors(res.data || [])

      if (res.data?.length > 0) {
        setSelectedSensor(res.data[0]._id)
      }
    } catch (err) {
      console.log(err)
    }
  }

  useEffect(() => {
    loadSensors()

    const today = new Date()

    const previous = new Date()

    previous.setDate(today.getDate() - 7)

    setFromDate(
      previous.toISOString().split('T')[0]
    )

    setToDate(
      today.toISOString().split('T')[0]
    )
  }, [])

  const loadAnalytics = async () => {
    try {
      const res = await axios.get(
        'http://localhost:5000/sensor-history/analytics',
        {
          params: {
            sensorId: selectedSensor,
            from: fromDate,
            to: toDate,
          },
        }
      )

      setAnalytics(res.data.data)
    } catch (err) {
      console.log(err)
    }
  }

  useEffect(() => {
    if (
      selectedSensor &&
      fromDate &&
      toDate
    ) {
      loadAnalytics()
    }
  }, [
    selectedSensor,
    fromDate,
    toDate,
  ])

  return (
    <Box p={3}>
      <Stack
        direction='row'
        justifyContent='space-between'
        alignItems='center'
        mb={4}
      >
        <Box>
          <Typography
            variant='h4'
            fontWeight='bold'
            color='white'
          >
            Sensor Analytics Dashboard
          </Typography>

          <Typography color='#9ca3af'>
            Historical Sensor Monitoring &
            Trends
          </Typography>
        </Box>
      </Stack>

      {/* FILTERS */}

      <Card
        sx={{
          p: 3,
          mb: 4,
          borderRadius: '24px',
          background:
            'linear-gradient(145deg, rgba(24,36,18,0.96), rgba(20,16,10,0.95))',
          border:
            '1px solid rgba(132,204,22,0.2)',
        }}
      >
        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              select
              label='Select Sensor'
              value={selectedSensor}
              onChange={(e) =>
                setSelectedSensor(
                  e.target.value
                )
              }
            >
              {sensors.map((sensor) => (
                <MenuItem
                  key={sensor._id}
                  value={sensor._id}
                >
                  {sensor.sensorName}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid item xs={12} md={3}>
            <TextField
              fullWidth
              type='date'
              label='From'
              InputLabelProps={{
                shrink: true,
              }}
              value={fromDate}
              onChange={(e) =>
                setFromDate(e.target.value)
              }
            />
          </Grid>

          <Grid item xs={12} md={3}>
            <TextField
              fullWidth
              type='date'
              label='To'
              InputLabelProps={{
                shrink: true,
              }}
              value={toDate}
              onChange={(e) =>
                setToDate(e.target.value)
              }
            />
          </Grid>

          <Grid item xs={12} md={2}>
            <Button
              fullWidth
              variant='contained'
              onClick={loadAnalytics}
              sx={{
                height: '56px',
                bgcolor: '#84cc16',
                color: '#000',
                fontWeight: 'bold',
              }}
            >
              Load
            </Button>
          </Grid>
        </Grid>
      </Card>

      {analytics && (
        <>
          {/* STATS */}

          <Grid container spacing={3} mb={4}>
            {[
              {
                title: 'Minimum Temp',
                value: `${analytics.minTemperature}°C`,
                icon: (
                  <DeviceThermostatIcon />
                ),
              },

              {
                title: 'Maximum Temp',
                value: `${analytics.maxTemperature}°C`,
                icon: (
                  <DeviceThermostatIcon />
                ),
              },

              {
                title: 'Average Temp',
                value: `${analytics.avgTemperature.toFixed(
                  1
                )}°C`,
                icon: (
                  <AnalyticsIcon />
                ),
              },

              {
                title: 'Average Humidity',
                value: `${analytics.avgHumidity.toFixed(
                  1
                )}%`,
                icon: <WaterDropIcon />,
              },
            ].map((item, index) => (
              <Grid
                item
                xs={12}
                md={6}
                lg={3}
                key={index}
              >
                <Card
                  sx={{
                    p: 3,
                    borderRadius: '24px',
                    background:
                      'linear-gradient(145deg, rgba(24,36,18,0.96), rgba(20,16,10,0.95))',
                    border:
                      '1px solid rgba(132,204,22,0.15)',
                  }}
                >
                  <Stack
                    direction='row'
                    justifyContent='space-between'
                    alignItems='center'
                  >
                    <Box>
                      <Typography
                        color='#9ca3af'
                      >
                        {item.title}
                      </Typography>

                      <Typography
                        variant='h4'
                        color='white'
                        fontWeight='bold'
                      >
                        {item.value}
                      </Typography>
                    </Box>

                    <Box
                      sx={{
                        width: 60,
                        height: 60,
                        borderRadius: '18px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent:
                          'center',
                        bgcolor:
                          'rgba(132,204,22,0.15)',
                        color: '#84cc16',
                      }}
                    >
                      {item.icon}
                    </Box>
                  </Stack>
                </Card>
              </Grid>
            ))}
          </Grid>

          {/* CHARTS */}

          <Grid container spacing={3}>
            <Grid item xs={12} lg={6}>
              <Card
                sx={{
                  p: 3,
                  borderRadius: '24px',
                  height: 420,
                  background:
                    'linear-gradient(145deg, rgba(24,36,18,0.96), rgba(20,16,10,0.95))',
                  border:
                    '1px solid rgba(132,204,22,0.15)',
                }}
              >
                <Typography
                  variant='h6'
                  mb={3}
                  color='white'
                >
                  Temperature Trend
                </Typography>

                <ResponsiveContainer
                  width='100%'
                  height='90%'
                >
                  <AreaChart
                    data={analytics.timeline}
                  >
                    <defs>
                      <linearGradient
                        id='temp'
                        x1='0'
                        y1='0'
                        x2='0'
                        y2='1'
                      >
                        <stop
                          offset='5%'
                          stopColor='#84cc16'
                          stopOpacity={0.8}
                        />

                        <stop
                          offset='95%'
                          stopColor='#84cc16'
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>

                    <CartesianGrid
                      strokeDasharray='3 3'
                      stroke='#1f2937'
                    />

                    <XAxis
                      dataKey='createdAt'
                      stroke='#9ca3af'
                    />

                    <YAxis stroke='#9ca3af' />

                    <Tooltip />

                    <Area
                      type='monotone'
                      dataKey='temperature'
                      stroke='#84cc16'
                      fill='url(#temp)'
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </Card>
            </Grid>

            <Grid item xs={12} lg={6}>
              <Card
                sx={{
                  p: 3,
                  borderRadius: '24px',
                  height: 420,
                  background:
                    'linear-gradient(145deg, rgba(24,36,18,0.96), rgba(20,16,10,0.95))',
                  border:
                    '1px solid rgba(132,204,22,0.15)',
                }}
              >
                <Typography
                  variant='h6'
                  mb={3}
                  color='white'
                >
                  Humidity Trend
                </Typography>

                <ResponsiveContainer
                  width='100%'
                  height='90%'
                >
                  <LineChart
                    data={analytics.timeline}
                  >
                    <CartesianGrid
                      strokeDasharray='3 3'
                      stroke='#1f2937'
                    />

                    <XAxis
                      dataKey='createdAt'
                      stroke='#9ca3af'
                    />

                    <YAxis stroke='#9ca3af' />

                    <Tooltip />

                    <Line
                      type='monotone'
                      dataKey='humidity'
                      stroke='#22c55e'
                      strokeWidth={3}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </Card>
            </Grid>
          </Grid>

          {/* TABLE */}

          <Card
            sx={{
              mt: 4,
              p: 3,
              borderRadius: '24px',
              background:
                'linear-gradient(145deg, rgba(24,36,18,0.96), rgba(20,16,10,0.95))',
              border:
                '1px solid rgba(132,204,22,0.15)',
            }}
          >
            <Typography
              variant='h6'
              color='white'
              mb={2}
            >
              Timeline Records
            </Typography>

            <Divider sx={{ mb: 2 }} />

            <Stack spacing={2}>
              {analytics.timeline.map(
                (
                  item: any,
                  index: number
                ) => (
                  <Box
                    key={index}
                    sx={{
                      p: 2,
                      borderRadius: '14px',
                      bgcolor:
                        'rgba(255,255,255,0.03)',
                      border:
                        '1px solid rgba(255,255,255,0.05)',
                    }}
                  >
                    <Grid container>
                      <Grid item xs={3}>
                        <Typography color='#9ca3af'>
                          Time
                        </Typography>

                        <Typography color='white'>
                          {new Date(
                            item.createdAt
                          ).toLocaleString()}
                        </Typography>
                      </Grid>

                      <Grid item xs={3}>
                        <Typography color='#9ca3af'>
                          Temperature
                        </Typography>

                        <Typography color='white'>
                          {item.temperature}
                          °C
                        </Typography>
                      </Grid>

                      <Grid item xs={3}>
                        <Typography color='#9ca3af'>
                          Humidity
                        </Typography>

                        <Typography color='white'>
                          {item.humidity}% RH
                        </Typography>
                      </Grid>
                    </Grid>
                  </Box>
                )
              )}
            </Stack>
          </Card>
        </>
      )}
    </Box>
  )
}

export default AnalyticsDashboard