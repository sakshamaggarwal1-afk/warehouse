import { useEffect, useState } from 'react'
import { socket } from '../../services/socket'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  MenuItem,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from '@mui/material'

import MuiAlert from '@mui/material/Alert'

import { DataGrid, GridColDef } from '@mui/x-data-grid'

import { sensorService } from '../../services/sensor.service'

const SensorManagement = () => {
  const [rows, setRows] = useState<any[]>([])

  const [error, setError] = useState('')

  const [snack, setSnack] = useState('')

  const [editOpen, setEditOpen] = useState(false)

  const [editId, setEditId] = useState('')

  const [editForm, setEditForm] = useState<any>({})
  const [liveAlert, setLiveAlert] =
  useState<any>(null)

  const [form, setForm] = useState({
    sensorName: '',

    sensorNumber: '',

    imeiNumber: '',

    // warehouseId: '',

    temperatureHighThreshold: '',

    temperatureLowThreshold: '',

    humidityHighThreshold: '',

    humidityLowThreshold: '',

    currentTemperature: '',

    currentHumidity: '',

    status: 'ACTIVE',

    isOnline: true,

    remarks: '',

    createdBy: 'admin',
  })

  const load = async () => {
    try {
      const data = await sensorService.getSensors()

      setRows(
        (data.data || []).map((x: any) => ({
          id: x._id,
          ...x,
        }))
      )

      setError('')
    } catch (e: any) {
      setError(e?.error_message || 'Failed to load sensors')
    }
  }

  useEffect(() => {
  load()

  socket.on(
    'sensorAlert',
    (data) => {
      console.log(
        'LIVE ALERT',
        data
      )

      setLiveAlert(data)
    }
  )

  return () => {
    socket.off('sensorAlert')
  }
}, [])

  const create = async () => {
    await sensorService.createSensor({
      ...form,

      temperatureHighThreshold: Number(
        form.temperatureHighThreshold
      ),

      temperatureLowThreshold: Number(
        form.temperatureLowThreshold
      ),

      humidityHighThreshold: Number(
        form.humidityHighThreshold
      ),

      humidityLowThreshold: Number(
        form.humidityLowThreshold
      ),

      currentTemperature: Number(
        form.currentTemperature
      ),

      currentHumidity: Number(
        form.currentHumidity
      ),

      createdLocalDateTime: new Date(),

      createdUtcDateTime: new Date(),

      createdTimezone: 'Asia/Calcutta',

      createdOffset: '+05:30',
    })

    setSnack('Sensor created successfully')

    setForm({
  sensorName: '',

  sensorNumber: '',

  imeiNumber: '',

  temperatureHighThreshold: '',

  temperatureLowThreshold: '',

  humidityHighThreshold: '',

  humidityLowThreshold: '',

  currentTemperature: '',

  currentHumidity: '',

  status: 'ACTIVE',

  isOnline: true,

  remarks: '',

  createdBy: 'admin',
})

    load()
  }

  const openEdit = (row: any) => {
    setEditId(row.id)

    setEditForm({
      ...row,
    })

    setEditOpen(true)
  }

  const update = async () => {
    await sensorService.updateSensor(editId, editForm)

    setEditOpen(false)

    setSnack('Sensor updated successfully')

    load()
  }

  const onDelete = async (id: string) => {
    if (!window.confirm('Delete this sensor?')) return

    await sensorService.deleteSensor(id)

    setSnack('Sensor deleted successfully')

    load()
  }

  const cols: GridColDef[] = [
    {
      field: 'sensorName',
      headerName: 'Sensor Name',
      flex: 1,
    },

    {
      field: 'sensorNumber',
      headerName: 'Sensor Number',
      flex: 1,
    },

    {
      field: 'imeiNumber',
      headerName: 'IMEI',
      flex: 1,
    },

    {
      field: 'currentTemperature',
      headerName: 'Temperature',
      flex: 1,
    },

    {
      field: 'currentHumidity',
      headerName: 'Humidity',
      flex: 1,
    },

    {
      field: 'status',
      headerName: 'Status',
      flex: 1,
    },

    {
      field: 'actions',
      headerName: 'Actions',
      flex: 1,
      sortable: false,

      renderCell: ({ row }) => (
        <Stack direction='row' spacing={1}>
          <Button
            size='small'
            onClick={() => openEdit(row)}
          >
            Edit
          </Button>

          <Button
            size='small'
            color='error'
            onClick={() => onDelete(row.id)}
          >
            Delete
          </Button>
        </Stack>
      ),
    },
  ]

  return (
    <Box sx={{ maxWidth: 1700, mx: 'auto', width: '100%' }}>
      <Typography variant='h5' mb={2}>
        Sensor Management
      </Typography>

      {error && <Alert severity='error'>{error}</Alert>}

      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label='Sensor Name'
                value={form.sensorName}
                onChange={(e) =>
                  setForm({
                    ...form,
                    sensorName: e.target.value,
                  })
                }
              />
            </Grid>

            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label='Sensor Number'
                value={form.sensorNumber}
                onChange={(e) =>
                  setForm({
                    ...form,
                    sensorNumber: e.target.value,
                  })
                }
              />
            </Grid>

            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label='IMEI Number'
                value={form.imeiNumber}
                onChange={(e) =>
                  setForm({
                    ...form,
                    imeiNumber: e.target.value,
                  })
                }
              />
            </Grid>

            {/* <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label='Warehouse ID'
                value={form.warehouseId}
                onChange={(e) =>
                  setForm({
                    ...form,
                    warehouseId: e.target.value,
                  })
                }
              />
            </Grid> */}

            <Grid item xs={12} md={2}>
              <TextField
                fullWidth
                label='Temp High'
                value={form.temperatureHighThreshold}
                onChange={(e) =>
                  setForm({
                    ...form,
                    temperatureHighThreshold:
                      e.target.value,
                  })
                }
              />
            </Grid>

            <Grid item xs={12} md={2}>
              <TextField
                fullWidth
                label='Temp Low'
                value={form.temperatureLowThreshold}
                onChange={(e) =>
                  setForm({
                    ...form,
                    temperatureLowThreshold:
                      e.target.value,
                  })
                }
              />
            </Grid>

            <Grid item xs={12} md={2}>
              <TextField
                fullWidth
                label='Humidity High'
                value={form.humidityHighThreshold}
                onChange={(e) =>
                  setForm({
                    ...form,
                    humidityHighThreshold:
                      e.target.value,
                  })
                }
              />
            </Grid>

            <Grid item xs={12} md={2}>
              <TextField
                fullWidth
                label='Humidity Low'
                value={form.humidityLowThreshold}
                onChange={(e) =>
                  setForm({
                    ...form,
                    humidityLowThreshold:
                      e.target.value,
                  })
                }
              />
            </Grid>

            <Grid item xs={12} md={2}>
              <TextField
                fullWidth
                label='Current Temp'
                value={form.currentTemperature}
                onChange={(e) =>
                  setForm({
                    ...form,
                    currentTemperature:
                      e.target.value,
                  })
                }
              />
            </Grid>

            <Grid item xs={12} md={2}>
              <TextField
                fullWidth
                label='Current Humidity'
                value={form.currentHumidity}
                onChange={(e) =>
                  setForm({
                    ...form,
                    currentHumidity:
                      e.target.value,
                  })
                }
              />
            </Grid>
            <Grid item xs={12} md={3}>
  <TextField
    fullWidth
    select
    label='Status'
    value={form.status}
    onChange={(e) =>
      setForm({
        ...form,
        status: e.target.value,
      })
    }
  >
    <MenuItem value='ACTIVE'>ACTIVE</MenuItem>

    <MenuItem value='INACTIVE'>INACTIVE</MenuItem>

    <MenuItem value='MAINTENANCE'>
      MAINTENANCE
    </MenuItem>

    <MenuItem value='FAULTY'>FAULTY</MenuItem>
  </TextField>
</Grid>

<Grid item xs={12} md={3}>
  <TextField
    fullWidth
    select
    label='Online Status'
    value={form.isOnline ? 'YES' : 'NO'}
    onChange={(e) =>
      setForm({
        ...form,
        isOnline: e.target.value === 'YES',
      })
    }
  >
    <MenuItem value='YES'>YES</MenuItem>

    <MenuItem value='NO'>NO</MenuItem>
  </TextField>
</Grid>

            <Grid item xs={12} md={3}>
              <Button
                fullWidth
                variant='contained'
                sx={{ height: '56px' }}
                onClick={create}
              >
                Create Sensor
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <div style={{ height: 500 }}>
            <DataGrid rows={rows} columns={cols} />
          </div>
        </CardContent>
      </Card>

      <Dialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        fullWidth
        maxWidth='sm'
      >
        <DialogTitle>Edit Sensor</DialogTitle>

        <DialogContent>
  <Grid container spacing={2} sx={{ mt: 0.5 }}>
    <Grid item xs={12} md={6}>
      <TextField
        fullWidth
        label='Sensor Name'
        value={editForm.sensorName || ''}
        onChange={(e) =>
          setEditForm({
            ...editForm,
            sensorName: e.target.value,
          })
        }
      />
    </Grid>

    <Grid item xs={12} md={6}>
      <TextField
        fullWidth
        label='Sensor Number'
        value={editForm.sensorNumber || ''}
        onChange={(e) =>
          setEditForm({
            ...editForm,
            sensorNumber: e.target.value,
          })
        }
      />
    </Grid>

    <Grid item xs={12} md={6}>
      <TextField
        fullWidth
        label='IMEI Number'
        value={editForm.imeiNumber || ''}
        onChange={(e) =>
          setEditForm({
            ...editForm,
            imeiNumber: e.target.value,
          })
        }
      />
    </Grid>

    <Grid item xs={12} md={3}>
      <TextField
        fullWidth
        label='Temp High'
        value={editForm.temperatureHighThreshold || ''}
        onChange={(e) =>
          setEditForm({
            ...editForm,
            temperatureHighThreshold: e.target.value,
          })
        }
      />
    </Grid>

    <Grid item xs={12} md={3}>
      <TextField
        fullWidth
        label='Temp Low'
        value={editForm.temperatureLowThreshold || ''}
        onChange={(e) =>
          setEditForm({
            ...editForm,
            temperatureLowThreshold: e.target.value,
          })
        }
      />
    </Grid>

    <Grid item xs={12} md={3}>
      <TextField
        fullWidth
        label='Humidity High'
        value={editForm.humidityHighThreshold || ''}
        onChange={(e) =>
          setEditForm({
            ...editForm,
            humidityHighThreshold: e.target.value,
          })
        }
      />
    </Grid>

    <Grid item xs={12} md={3}>
      <TextField
        fullWidth
        label='Humidity Low'
        value={editForm.humidityLowThreshold || ''}
        onChange={(e) =>
          setEditForm({
            ...editForm,
            humidityLowThreshold: e.target.value,
          })
        }
      />
    </Grid>

    <Grid item xs={12} md={3}>
      <TextField
        fullWidth
        label='Current Temperature'
        value={editForm.currentTemperature || ''}
        onChange={(e) =>
          setEditForm({
            ...editForm,
            currentTemperature: e.target.value,
          })
        }
      />
    </Grid>

    <Grid item xs={12} md={3}>
      <TextField
        fullWidth
        label='Current Humidity'
        value={editForm.currentHumidity || ''}
        onChange={(e) =>
          setEditForm({
            ...editForm,
            currentHumidity: e.target.value,
          })
        }
      />
    </Grid>

    <Grid item xs={12} md={3}>
      <TextField
        fullWidth
        select
        label='Status'
        value={editForm.status || 'ACTIVE'}
        onChange={(e) =>
          setEditForm({
            ...editForm,
            status: e.target.value,
          })
        }
      >
        <MenuItem value='ACTIVE'>ACTIVE</MenuItem>

        <MenuItem value='INACTIVE'>INACTIVE</MenuItem>

        <MenuItem value='MAINTENANCE'>
          MAINTENANCE
        </MenuItem>

        <MenuItem value='FAULTY'>FAULTY</MenuItem>
      </TextField>
    </Grid>

    <Grid item xs={12} md={3}>
      <TextField
        fullWidth
        select
        label='Online Status'
        value={editForm.isOnline ? 'YES' : 'NO'}
        onChange={(e) =>
          setEditForm({
            ...editForm,
            isOnline: e.target.value === 'YES',
          })
        }
      >
        <MenuItem value='YES'>YES</MenuItem>

        <MenuItem value='NO'>NO</MenuItem>
      </TextField>
    </Grid>

    <Grid item xs={12}>
      <TextField
        fullWidth
        multiline
        rows={3}
        label='Remarks'
        value={editForm.remarks || ''}
        onChange={(e) =>
          setEditForm({
            ...editForm,
            remarks: e.target.value,
          })
        }
      />
    </Grid>
  </Grid>
</DialogContent>

        <DialogActions>
          <Button onClick={() => setEditOpen(false)}>
            Cancel
          </Button>

          <Button variant='contained' onClick={update}>
            Update
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={!!snack}
        autoHideDuration={2500}
        onClose={() => setSnack('')}
      >
        <MuiAlert
          severity='success'
          variant='filled'
          onClose={() => setSnack('')}
        >
          {snack}
        </MuiAlert>
      </Snackbar>

      <Snackbar
  open={!!liveAlert}
  autoHideDuration={5000}
  onClose={() =>
    setLiveAlert(null)
  }
  anchorOrigin={{
    vertical: 'top',
    horizontal: 'right',
  }}
  sx={{ zIndex: 999999 }}
>
  <MuiAlert
    severity='error'
    variant='filled'
    onClose={() =>
      setLiveAlert(null)
    }
  >
    {liveAlert?.message}

  <br />

  Device ID:
  {' '}
  {liveAlert?.deviceId}

  <br />

  Sensor Number:
  {' '}
  {liveAlert?.sensorNumber}

  <br />

  Warehouse:
  {' '}
  {liveAlert?.warehouseName}

  <br />

  Current Value:
  {' '}
  {liveAlert?.currentValue}

   
  </MuiAlert>
</Snackbar>
    </Box>
  )
}

export default SensorManagement