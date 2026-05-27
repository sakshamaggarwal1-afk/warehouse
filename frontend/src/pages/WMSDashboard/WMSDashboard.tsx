// import { useEffect, useMemo, useState } from 'react'

// import {
//   Box,
//   Card,
//   Chip,
//   Grid,
//   Stack,
//   Typography,
//   LinearProgress,
// } from '@mui/material'

// import WarehouseIcon from '@mui/icons-material/Warehouse'
// import DeviceThermostatIcon from '@mui/icons-material/DeviceThermostat'
// import WaterDropIcon from '@mui/icons-material/WaterDrop'
// import SensorsIcon from '@mui/icons-material/Sensors'
// import WarningAmberIcon from '@mui/icons-material/WarningAmber'
// import WifiTetheringIcon from '@mui/icons-material/WifiTethering'

// import { socket } from '../../services/socket'

// import { warehouseService } from '../../services/warehouse.service'
// import { sensorService } from '../../services/sensor.service'

// const WMSDashboard = () => {
//   const [warehouses, setWarehouses] = useState<any[]>([])

//   const [sensors, setSensors] = useState<any[]>([])

//   const loadData = async () => {
//     try {
//       const warehouseRes =
//         await warehouseService.getWarehouses()

//       const sensorRes =
//         await sensorService.getSensors()

//       setWarehouses(warehouseRes.data || [])

//       setSensors(sensorRes.data || [])
//     } catch (err) {
//       console.log(err)
//     }
//   }

//   useEffect(() => {
//     loadData()
//   }, [])

//   useEffect(() => {
//     socket.on('sensor:alert', () => {
//       loadData()
//     })

//     return () => {
//       socket.off('sensor:alert')
//     }
//   }, [])

//   const getWarehouseSensor = (
//     warehouseId: string
//   ) => {
//     return sensors.find(
//       (sensor) =>
//         sensor.warehouseId?._id === warehouseId
//     )
//   }

//   const getStatus = (sensor: any) => {
//     if (!sensor) return 'OFFLINE'

//     if (
//       sensor.currentTemperature >
//         sensor.temperatureHighThreshold ||
//       sensor.currentHumidity >
//         sensor.humidityHighThreshold
//     ) {
//       return 'CRITICAL'
//     }

//     if (
//       sensor.currentTemperature <
//         sensor.temperatureLowThreshold ||
//       sensor.currentHumidity <
//         sensor.humidityLowThreshold
//     ) {
//       return 'WARNING'
//     }

//     return 'SAFE'
//   }

//   const getStatusColor = (status: string) => {
//     switch (status) {
//       case 'CRITICAL':
//         return '#ff3b30'

//       case 'WARNING':
//         return '#ff9500'

//       case 'SAFE':
//         return '#22c55e'

//       default:
//         return '#6b7280'
//     }
//   }

//   const totalWarehouses = warehouses.length

//   const totalSensors = sensors.length

//   const onlineSensors = sensors.filter(
//     (x) => x.isOnline
//   ).length

//   const totalAlerts = sensors.filter((sensor) => {
//     return (
//       sensor.currentTemperature >
//         sensor.temperatureHighThreshold ||
//       sensor.currentTemperature <
//         sensor.temperatureLowThreshold ||
//       sensor.currentHumidity >
//         sensor.humidityHighThreshold ||
//       sensor.currentHumidity <
//         sensor.humidityLowThreshold
//     )
//   }).length

//   return (
//     <Box
//       sx={{
//         p: 3,
//         minHeight: '100vh',
//       }}
//     >
//       {/* TOP HEADER */}
//       <Stack
//         direction='row'
//         justifyContent='space-between'
//         alignItems='center'
//         mb={4}
//       >
//         <Box>
//           <Typography
//             variant='h4'
//             fontWeight='bold'
//             sx={{
//               color: '#fff',
//             }}
//           >
//             WMS Operational Dashboard
//           </Typography>

//           <Typography
//             sx={{
//               color: '#9ca3af',
//             }}
//           >
//             Real-Time Warehouse Monitoring
//           </Typography>
//         </Box>

//         <Chip
//           icon={
//             <WifiTetheringIcon
//               sx={{ color: '#22c55e !important' }}
//             />
//           }
//           label='LIVE'
//           sx={{
//             bgcolor: 'rgba(34,197,94,0.15)',
//             color: '#22c55e',
//             fontWeight: 'bold',
//             px: 1,
//           }}
//         />
//       </Stack>

//       {/* TOP CARDS */}
//       <Grid container spacing={3} mb={4}>
//         {[
//           {
//             title: 'Warehouses',
//             value: totalWarehouses,
//             icon: <WarehouseIcon />,
//             color: '#22c55e',
//           },

//           {
//             title: 'Sensors',
//             value: totalSensors,
//             icon: <SensorsIcon />,
//             color: '#3b82f6',
//           },

//           {
//             title: 'Online Sensors',
//             value: onlineSensors,
//             icon: <WifiTetheringIcon />,
//             color: '#06b6d4',
//           },

//           {
//             title: 'Active Alerts',
//             value: totalAlerts,
//             icon: <WarningAmberIcon />,
//             color: '#ff9500',
//           },
//         ].map((item, i) => (
//           <Grid item xs={12} md={6} lg={3} key={i}>
//             <Card
//               sx={{
//                 p: 2.5,
//                 borderRadius: '22px',
//                 position: 'relative',
//                 overflow: 'hidden',
//                 border:
//                   '1px solid rgba(255,255,255,0.08)',
//                 background:
//                   'linear-gradient(145deg, rgba(10,25,47,0.92), rgba(15,23,42,0.75))',
//                 backdropFilter: 'blur(14px)',
//                 transition: '0.3s',

//                 '&:hover': {
//                   transform: 'translateY(-4px)',
//                 },
//               }}
//             >
//               <Stack
//                 direction='row'
//                 justifyContent='space-between'
//                 alignItems='center'
//               >
//                 <Box>
//                   <Typography
//                     sx={{
//                       color: '#9ca3af',
//                       fontSize: 14,
//                     }}
//                   >
//                     {item.title}
//                   </Typography>

//                   <Typography
//                     variant='h3'
//                     fontWeight='bold'
//                     sx={{
//                       color: '#fff',
//                     }}
//                   >
//                     {item.value}
//                   </Typography>
//                 </Box>

//                 <Box
//                   sx={{
//                     width: 65,
//                     height: 65,
//                     borderRadius: '18px',
//                     display: 'flex',
//                     alignItems: 'center',
//                     justifyContent: 'center',
//                     bgcolor: `${item.color}22`,
//                     color: item.color,
//                   }}
//                 >
//                   {item.icon}
//                 </Box>
//               </Stack>
//             </Card>
//           </Grid>
//         ))}
//       </Grid>

//       {/* WAREHOUSE GRID */}
//       <Grid container spacing={3}>
//         {warehouses.map((warehouse) => {
//           const sensor = getWarehouseSensor(
//             warehouse._id
//           )

//           const status = getStatus(sensor)

//           const statusColor =
//             getStatusColor(status)

//           return (
//             <Grid
//               item
//               xs={12}
//               md={6}
//               lg={4}
//               key={warehouse._id}
//             >
//               <Card
//                 sx={{
//                   height: '100%',
//                   borderRadius: '24px',
//                   overflow: 'hidden',
//                   border:
//                     '1px solid rgba(255,255,255,0.08)',
//                   background:
//                     'background:linear-gradient(145deg, rgba(24,36,18,0.95), rgba(20,16,10,0.92))',
//                   backdropFilter: 'blur(14px)',
//                   transition: '0.35s',

//                   '&:hover': {
//                     transform: 'translateY(-6px)',
//                     boxShadow:
//                       '0 20px 50px rgba(0,0,0,0.45)',
//                   },
//                 }}
//               >
//                 {/* TOP */}
//                 <Box
//                   sx={{
//                     p: 2.5,
//                     borderBottom:
//                       '1px solid rgba(255,255,255,0.06)',
//                   }}
//                 >
//                   <Stack
//                     direction='row'
//                     justifyContent='space-between'
//                     alignItems='center'
//                   >
//                     <Box>
//                       <Typography
//                         variant='h6'
//                         fontWeight='bold'
//                         sx={{
//                           color: '#fff',
//                         }}
//                       >
//                         {warehouse.warehouseName}
//                       </Typography>

//                       <Typography
//                         sx={{
//                           color: '#9ca3af',
//                           mt: 0.5,
//                         }}
//                       >
//                         {warehouse.warehouseNumber}
//                       </Typography>
//                     </Box>

//                     <Chip
//                       label={status}
//                       sx={{
//                         bgcolor: `${statusColor}22`,
//                         color: statusColor,
//                         fontWeight: 'bold',
//                       }}
//                     />
//                   </Stack>
//                 </Box>

//                 {/* BODY */}
//                 <Box sx={{ p: 2.5 }}>
//                   {sensor ? (
//                     <>
//                       <Stack spacing={3}>
//                         {/* TEMP */}
//                         <Box>
//                           <Stack
//                             direction='row'
//                             justifyContent='space-between'
//                             mb={1}
//                           >
//                             <Stack
//                               direction='row'
//                               spacing={1}
//                               alignItems='center'
//                             >
//                               <DeviceThermostatIcon
//                                 sx={{
//                                   color: '#ff9500',
//                                 }}
//                               />

//                               <Typography
//                                 sx={{
//                                   color: '#cbd5e1',
//                                 }}
//                               >
//                                 Temperature
//                               </Typography>
//                             </Stack>

//                             <Typography
//                               fontWeight='bold'
//                               sx={{
//                                 color: '#fff',
//                               }}
//                             >
//                               {
//                                 sensor.currentTemperature
//                               }
//                               °C
//                             </Typography>
//                           </Stack>

//                           <LinearProgress
//                             variant='determinate'
//                             value={Math.min(
//                               sensor.currentTemperature,
//                               100
//                             )}
//                             sx={{
//                               height: 8,
//                               borderRadius: 10,
//                               bgcolor:
//                                 'rgba(255,255,255,0.08)',

//                               '& .MuiLinearProgress-bar':
//                                 {
//                                   bgcolor:
//                                     '#ff9500',
//                                 },
//                             }}
//                           />
//                         </Box>

//                         {/* HUMIDITY */}
//                         <Box>
//                           <Stack
//                             direction='row'
//                             justifyContent='space-between'
//                             mb={1}
//                           >
//                             <Stack
//                               direction='row'
//                               spacing={1}
//                               alignItems='center'
//                             >
//                               <WaterDropIcon
//                                 sx={{
//                                   color: '#38bdf8',
//                                 }}
//                               />

//                               <Typography
//                                 sx={{
//                                   color: '#cbd5e1',
//                                 }}
//                               >
//                                 Humidity
//                               </Typography>
//                             </Stack>

//                             <Typography
//                               fontWeight='bold'
//                               sx={{
//                                 color: '#fff',
//                               }}
//                             >
//                               {
//                                 sensor.currentHumidity
//                               }
//                               % RH
//                             </Typography>
//                           </Stack>

//                           <LinearProgress
//                             variant='determinate'
//                             value={Math.min(
//                               sensor.currentHumidity,
//                               100
//                             )}
//                             sx={{
//                               height: 8,
//                               borderRadius: 10,
//                               bgcolor:
//                                 'rgba(255,255,255,0.08)',

//                               '& .MuiLinearProgress-bar':
//                                 {
//                                   bgcolor:
//                                     '#38bdf8',
//                                 },
//                             }}
//                           />
//                         </Box>

//                         {/* SENSOR STATUS */}
//                         <Stack
//                           direction='row'
//                           justifyContent='space-between'
//                           alignItems='center'
//                         >
//                           <Typography
//                             sx={{
//                               color: '#9ca3af',
//                             }}
//                           >
//                             Sensor Status
//                           </Typography>

//                           <Chip
//                             label={
//                               sensor.isOnline
//                                 ? 'ONLINE'
//                                 : 'OFFLINE'
//                             }
//                             sx={{
//                               bgcolor:
//                                 sensor.isOnline
//                                   ? 'rgba(34,197,94,0.15)'
//                                   : 'rgba(239,68,68,0.15)',

//                               color:
//                                 sensor.isOnline
//                                   ? '#22c55e'
//                                   : '#ef4444',

//                               fontWeight: 'bold',
//                             }}
//                           />
//                         </Stack>

//                         {/* RANGES */}
//                         <Box
//                           sx={{
//                             mt: 1,
//                             p: 2,
//                             borderRadius: '16px',
//                             bgcolor:
//                               'rgba(255,255,255,0.03)',
//                             border:
//                               '1px solid rgba(255,255,255,0.05)',
//                           }}
//                         >
//                           <Typography
//                             sx={{
//                               color: '#9ca3af',
//                               mb: 1,
//                               fontSize: 13,
//                             }}
//                           >
//                             CONFIGURED RANGE
//                           </Typography>

//                           <Typography
//                             sx={{
//                               color: '#fff',
//                               mb: 1,
//                             }}
//                           >
//                             Temp:
//                             {
//                               sensor.temperatureLowThreshold
//                             }
//                             °C —
//                             {
//                               sensor.temperatureHighThreshold
//                             }
//                             °C
//                           </Typography>

//                           <Typography
//                             sx={{
//                               color: '#fff',
//                             }}
//                           >
//                             Humidity:
//                             {
//                               sensor.humidityLowThreshold
//                             }
//                             % —
//                             {
//                               sensor.humidityHighThreshold
//                             }
//                             %
//                           </Typography>
//                         </Box>
//                       </Stack>
//                     </>
//                   ) : (
//                     <Box
//                       sx={{
//                         py: 6,
//                         textAlign: 'center',
//                       }}
//                     >
//                       <SensorsIcon
//                         sx={{
//                           fontSize: 60,
//                           color: '#ef4444',
//                           opacity: 0.6,
//                         }}
//                       />

//                       <Typography
//                         mt={2}
//                         sx={{
//                           color: '#ef4444',
//                           fontWeight: 'bold',
//                         }}
//                       >
//                         NO SENSOR LINKED
//                       </Typography>
//                     </Box>
//                   )}
//                 </Box>
//               </Card>
//             </Grid>
//           )
//         })}
//       </Grid>
//     </Box>
//   )
// }
// export default WMSDashboard

import { useEffect, useState } from 'react'

import {
  Box,
  Card,
  Chip,
  Grid,
  Stack,
  Typography,
  LinearProgress,
} from '@mui/material'

import WarehouseIcon from '@mui/icons-material/Warehouse'
import DeviceThermostatIcon from '@mui/icons-material/DeviceThermostat'
import WaterDropIcon from '@mui/icons-material/WaterDrop'
import SensorsIcon from '@mui/icons-material/Sensors'
import WarningAmberIcon from '@mui/icons-material/WarningAmber'
import WifiTetheringIcon from '@mui/icons-material/WifiTethering'
import AccessTimeIcon from '@mui/icons-material/AccessTime'



import { socket } from '../../services/socket'

import { warehouseService } from '../../services/warehouse.service'
import { sensorService } from '../../services/sensor.service'

const WMSDashboard = () => {
  const [warehouses, setWarehouses] = useState<any[]>([])
  const [currentTime, setCurrentTime] =
  useState(new Date())

  const [sensors, setSensors] = useState<any[]>([])

  const loadData = async () => {
    try {
      const warehouseRes =
        await warehouseService.getWarehouses()

      const sensorRes =
        await sensorService.getSensors()

      setWarehouses(warehouseRes.data || [])

      setSensors(sensorRes.data || [])
    } catch (err) {
      console.log(err)
    }
  }

  useEffect(() => {
    loadData()
  }, [])
  useEffect(() => {
  const interval = setInterval(() => {
    setCurrentTime(new Date())
  }, 1000)

  return () => clearInterval(interval)
}, [])

  useEffect(() => {
    socket.on('sensor:alert', () => {
      loadData()
    })

    return () => {
      socket.off('sensor:alert')
    }
  }, [])

  const getWarehouseSensor = (
    warehouseId: string
  ) => {
    return sensors.find(
      (sensor) =>
        sensor.warehouseId?._id === warehouseId
    )
  }

  const getStatus = (sensor: any) => {
    if (!sensor) return 'OFFLINE'

    if (
      sensor.currentTemperature >
        sensor.temperatureHighThreshold ||
      sensor.currentHumidity >
        sensor.humidityHighThreshold
    ) {
      return 'CRITICAL'
    }

    if (
      sensor.currentTemperature <
        sensor.temperatureLowThreshold ||
      sensor.currentHumidity <
        sensor.humidityLowThreshold
    ) {
      return 'WARNING'
    }

    return 'SAFE'
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'CRITICAL':
        return '#ff4d4f'

      case 'WARNING':
        return '#f59e0b'

      case 'SAFE':
        return '#22c55e'

      default:
        return '#94a3b8'
    }
  }

  const totalWarehouses = warehouses.length

  const totalSensors = sensors.length

  const onlineSensors = sensors.filter(
    (x) => x.isOnline
  ).length

  const totalAlerts = sensors.filter((sensor) => {
    return (
      sensor.currentTemperature >
        sensor.temperatureHighThreshold ||
      sensor.currentTemperature <
        sensor.temperatureLowThreshold ||
      sensor.currentHumidity >
        sensor.humidityHighThreshold ||
      sensor.currentHumidity <
        sensor.humidityLowThreshold
    )
  }).length

  return (
    <Box
      sx={{
        p: 3,
        minHeight: '100vh',
      }}
    >
      {/* HEADER */}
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
            sx={{
              color: '#ffffff',
            }}
          >
            WMS Operational Dashboard
          </Typography>

          <Typography
            sx={{
              color: '#8fbf7f',
              mt: 0.5,
            }}
          >
            Real-Time Warehouse Monitoring
          </Typography>
        </Box>

        <Chip
          icon={
            <WifiTetheringIcon
              sx={{
                color: '#22c55e !important',
              }}
            />
          }
          label='LIVE'
          sx={{
            bgcolor: 'rgba(34,197,94,0.15)',
            color: '#22c55e',
            fontWeight: 'bold',
            px: 1.2,
            border:
              '1px solid rgba(34,197,94,0.3)',
          }}
        />
      </Stack>

      {/* TOP STATS */}
      <Grid container spacing={3} mb={4}>
        {[
          {
            title: 'Warehouses',
            value: totalWarehouses,
            icon: <WarehouseIcon />,
            color: '#22c55e',
          },

          {
            title: 'Sensors',
            value: totalSensors,
            icon: <SensorsIcon />,
            color: '#8b5cf6',
          },

          {
            title: 'Online Sensors',
            value: onlineSensors,
            icon: <WifiTetheringIcon />,
            color: '#06b6d4',
          },

          {
            title: 'Active Alerts',
            value: totalAlerts,
            icon: <WarningAmberIcon />,
            color: '#f59e0b',
          },
        ].map((item, i) => (
          <Grid item xs={12} md={6} lg={3} key={i}>
            <Card
              sx={{
                p: 2.5,
                borderRadius: '24px',
                border:
                  '1px solid rgba(120,180,90,0.15)',

                background:
                  'linear-gradient(135deg, rgba(24,36,18,0.96), rgba(18,22,14,0.94))',

                backdropFilter: 'blur(16px)',

                boxShadow:
                  '0 10px 30px rgba(0,0,0,0.35)',

                transition: '0.3s',

                '&:hover': {
                  transform: 'translateY(-5px)',
                  border:
                    '1px solid rgba(120,180,90,0.35)',
                },
              }}
            >
              <Stack
                direction='row'
                justifyContent='space-between'
                alignItems='center'
              >
                <Box>
                  <Typography
                    sx={{
                      color: '#a1a1aa',
                      fontSize: 14,
                    }}
                  >
                    {item.title}
                  </Typography>

                  <Typography
                    variant='h3'
                    fontWeight='bold'
                    sx={{
                      color: '#fff',
                    }}
                  >
                    {item.value}
                  </Typography>
                </Box>

                <Box
                  sx={{
                    width: 68,
                    height: 68,
                    borderRadius: '22px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',

                    bgcolor: `${item.color}20`,
                    color: item.color,

                    border: `1px solid ${item.color}35`,
                  }}
                >
                  {item.icon}
                </Box>
              </Stack>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* WAREHOUSE CARDS */}
      <Grid container spacing={3}>
        {warehouses.map((warehouse) => {
          const sensor = getWarehouseSensor(
            warehouse._id
          )

          const status = getStatus(sensor)

          const statusColor =
            getStatusColor(status)

          return (
            <Grid
              item
              xs={12}
              md={6}
              lg={4}
              key={warehouse._id}
            >
              <Card
                sx={{
                  height: '100%',
                  borderRadius: '28px',
                  overflow: 'hidden',

                  background:
                    'linear-gradient(145deg, rgba(18,28,16,0.98), rgba(12,18,10,0.95))',

                  border:
                    '1px solid rgba(120,180,90,0.12)',

                  boxShadow:
                    '0 15px 45px rgba(0,0,0,0.4)',

                  backdropFilter: 'blur(18px)',

                  transition: '0.35s',

                  '&:hover': {
                    transform: 'translateY(-6px)',
                    border:
                      '1px solid rgba(120,180,90,0.28)',
                  },
                }}
              >
                {/* TOP */}
                <Box
                  sx={{
                    p: 3,
                    borderBottom:
                      '1px solid rgba(255,255,255,0.05)',
                  }}
                >
                  <Stack
                    direction='row'
                    justifyContent='space-between'
                    alignItems='flex-start'
                  >
                    <Box>
                      <Typography
                        variant='h5'
                        fontWeight='bold'
                        sx={{
                          color: '#ffffff',
                        }}
                      >
                        {warehouse.warehouseName}
                      </Typography>

                      <Typography
                        sx={{
                          color: '#7ee787',
                          mt: 1,
                          fontSize: 22,
                        }}
                      >
                        {warehouse.warehouseNumber}
                      </Typography>
                    </Box>

                    <Chip
                      label={status}
                      sx={{
                        bgcolor: `${statusColor}20`,
                        color: statusColor,
                        fontWeight: 'bold',
                        border:
                          `1px solid ${statusColor}30`,
                      }}
                    />
                  </Stack>
                </Box>

                {/* BODY */}
                <Box sx={{ p: 3 }}>
                  {sensor ? (
                    <Stack spacing={3}>
                      {/* TEMP */}
                      <Box>
                        <Stack
                          direction='row'
                          justifyContent='space-between'
                          mb={1}
                        >
                          <Stack
                            direction='row'
                            spacing={1}
                            alignItems='center'
                          >
                            <DeviceThermostatIcon
                              sx={{
                                color: '#eab308',
                              }}
                            />

                            <Typography
                              sx={{
                                color: '#e5e7eb',
                              }}
                            >
                              Temperature
                            </Typography>
                          </Stack>

                          <Typography
                            fontWeight='bold'
                            sx={{
                              color: '#fff',
                              fontSize: 30,
                            }}
                          >
                            {
                              sensor.currentTemperature
                            }
                            °C
                          </Typography>
                        </Stack>

                        <LinearProgress
                          variant='determinate'
                          value={Math.min(
                            sensor.currentTemperature,
                            100
                          )}
                          sx={{
                            height: 10,
                            borderRadius: 10,

                            bgcolor:
                              'rgba(255,255,255,0.08)',

                            '& .MuiLinearProgress-bar':
                              {
                                bgcolor:
                                  '#84cc16',
                              },
                          }}
                        />
                      </Box>

                      {/* HUMIDITY */}
                      <Box>
                        <Stack
                          direction='row'
                          justifyContent='space-between'
                          mb={1}
                        >
                          <Stack
                            direction='row'
                            spacing={1}
                            alignItems='center'
                          >
                            <WaterDropIcon
                              sx={{
                                color: '#38bdf8',
                              }}
                            />

                            <Typography
                              sx={{
                                color: '#e5e7eb',
                              }}
                            >
                              Humidity
                            </Typography>
                          </Stack>

                          <Typography
                            fontWeight='bold'
                            sx={{
                              color: '#fff',
                              fontSize: 30,
                            }}
                          >
                            {
                              sensor.currentHumidity
                            }
                            % RH
                          </Typography>
                        </Stack>

                        <LinearProgress
                          variant='determinate'
                          value={Math.min(
                            sensor.currentHumidity,
                            100
                          )}
                          sx={{
                            height: 10,
                            borderRadius: 10,

                            bgcolor:
                              'rgba(255,255,255,0.08)',

                            '& .MuiLinearProgress-bar':
                              {
                                bgcolor:
                                  '#22c55e',
                              },
                          }}
                        />
                      </Box>

                      {/* SENSOR STATUS */}
                      <Stack
                        direction='row'
                        justifyContent='space-between'
                        alignItems='center'
                      >
                        <Typography
                          sx={{
                            color: '#9ca3af',
                            fontSize: 16,
                          }}
                        >
                          Sensor Status
                        </Typography>

                        <Chip
                          label={
                            sensor.isOnline
                              ? 'ONLINE'
                              : 'OFFLINE'
                          }
                          sx={{
                            bgcolor:
                              sensor.isOnline
                                ? 'rgba(34,197,94,0.15)'
                                : 'rgba(239,68,68,0.15)',

                            color:
                              sensor.isOnline
                                ? '#22c55e'
                                : '#ef4444',

                            fontWeight: 'bold',

                            border:
                              sensor.isOnline
                                ? '1px solid rgba(34,197,94,0.3)'
                                : '1px solid rgba(239,68,68,0.3)',
                          }}
                        />
                      </Stack>

                      {/* CONFIGURED RANGE */}
                      <Box
                        sx={{
                          p: 2.5,
                          borderRadius: '18px',

                          background:
                            'rgba(255,255,255,0.03)',

                          border:
                            '1px solid rgba(255,255,255,0.05)',
                        }}
                      >
                        <Typography
                          sx={{
                            color: '#84cc16',
                            fontSize: 13,
                            mb: 1.5,
                            fontWeight: 'bold',
                          }}
                        >
                          CONFIGURED RANGE
                        </Typography>

                        <Typography
                          sx={{
                            color: '#fff',
                            mb: 1,
                            fontSize: 16,
                          }}
                        >
                          Temp:{' '}
                          {
                            sensor.temperatureLowThreshold
                          }
                          °C to{' '}
                          {
                            sensor.temperatureHighThreshold
                          }
                          °C
                        </Typography>

                        <Typography
                          sx={{
                            color: '#fff',
                            fontSize: 16,
                          }}
                        >
                          Humidity:{' '}
                          {
                            sensor.humidityLowThreshold
                          }
                          % to{' '}
                          {
                            sensor.humidityHighThreshold
                          }
                          %
                        </Typography>
                      </Box>

                      {/* LAST UPDATED */}
                      <Stack
                        direction='row'
                        spacing={1}
                        alignItems='center'
                      >
                        <AccessTimeIcon
                          sx={{
                            color: '#84cc16',
                            fontSize: 18,
                          }}
                        />

                        <Typography
                          sx={{
                            color: '#9ad47f',
                            fontSize: 15,
                          }}
                        >
                          Last Updated:{' '}
                          {currentTime.toLocaleTimeString()}
                        </Typography>
                      </Stack>
                    </Stack>
                  ) : (
                    <Box
                      sx={{
                        py: 8,
                        textAlign: 'center',
                      }}
                    >
                      <SensorsIcon
                        sx={{
                          fontSize: 80,
                          color: '#ef4444',
                          opacity: 0.6,
                        }}
                      />

                      <Typography
                        mt={2}
                        sx={{
                          color: '#ef4444',
                          fontWeight: 'bold',
                          fontSize: 22,
                        }}
                      >
                        NO SENSOR LINKED
                      </Typography>
                    </Box>
                  )}
                </Box>
              </Card>
            </Grid>
          )
        })}
      </Grid>
    </Box>
  )
}

export default WMSDashboard