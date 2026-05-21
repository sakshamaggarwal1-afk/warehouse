import { useEffect, useState } from 'react'

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  MenuItem,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from '@mui/material'

import MuiAlert from '@mui/material/Alert'

import {
  DataGrid,
  GridColDef,
} from '@mui/x-data-grid'

import { warehouseService } from '../../services/warehouse.service'

import { sensorService } from '../../services/sensor.service'

import { warehouseSensorMappingService } from '../../services/warehouseSensorMapping.service'

const WarehouseSensorMappingManagement = () => {
  const [rows, setRows] = useState<any[]>([])

  const [warehouses, setWarehouses] = useState<any[]>(
    []
  )

  const [sensors, setSensors] = useState<any[]>([])

  const [error, setError] = useState('')

  const [snack, setSnack] = useState('')

  const [form, setForm] = useState({
    warehouseId: '',

    sensorId: '',

    createdBy: 'admin',
  })

  const load = async () => {
    try {
      const mappingData =
        await warehouseSensorMappingService.getMappings()

      setRows(
        (mappingData.data || []).map((x: any) => ({
          id: x._id,
          ...x,
        }))
      )

      const warehouseData =
        await warehouseService.getWarehouses()

      setWarehouses(
        warehouseData.data || warehouseData.items || []
      )

      const sensorData =
        await sensorService.getSensors()

      setSensors(
        (sensorData.data || []).filter(
          (x: any) => !x.isLinked
        )
      )

      setError('')
    } catch (e: any) {
      setError(
        e?.error_message ||
          'Failed to load mapping data'
      )
    }
  }

  useEffect(() => {
    load()
  }, [])

  const create = async () => {
    await warehouseSensorMappingService.createMapping(
      {
        ...form,

        createdLocalDateTime: new Date(),

        createdUtcDateTime: new Date(),

        createdTimezone: 'Asia/Calcutta',

        createdOffset: '+05:30',
      }
    )

    setSnack('Mapping created successfully')

    setForm({
      warehouseId: '',

      sensorId: '',

      createdBy: 'admin',
    })

    load()
  }

  const onDelete = async (id: string) => {
    if (!window.confirm('Unlink mapping?'))
      return

    await warehouseSensorMappingService.deleteMapping(
      id
    )

    setSnack('Mapping removed successfully')

    load()
  }

  const cols: GridColDef[] = [
    {
      field: 'warehouse',
      headerName: 'Warehouse',
      flex: 1,

      valueGetter: (_, row) =>
        row.warehouseId?.warehouseName || '-',
    },

    {
      field: 'sensor',
      headerName: 'Sensor',
      flex: 1,

      valueGetter: (_, row) =>
        row.sensorId?.sensorName || '-',
    },

    {
      field: 'imei',
      headerName: 'IMEI',
      flex: 1,

      valueGetter: (_, row) =>
        row.sensorId?.imeiNumber || '-',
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
        <Stack direction='row'>
          <Button
            color='error'
            size='small'
            onClick={() => onDelete(row.id)}
          >
            Unlink
          </Button>
        </Stack>
      ),
    },
  ]

  return (
    <Box
      sx={{
        maxWidth: 1700,
        mx: 'auto',
        width: '100%',
      }}
    >
      <Typography variant='h5' mb={2}>
        Warehouse Sensor Mapping
      </Typography>

      {error && (
        <Alert severity='error'>{error}</Alert>
      )}

      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs={12} md={5}>
              <TextField
                fullWidth
                select
                label='Warehouse'
                value={form.warehouseId}
                onChange={(e) =>
                  setForm({
                    ...form,
                    warehouseId: e.target.value,
                  })
                }
              >
                {warehouses.map((warehouse: any) => (
                  <MenuItem
                    key={warehouse._id}
                    value={warehouse._id}
                  >
                    {warehouse.warehouseName}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            {/* <Grid item xs={12} md={5}>
              <TextField
                fullWidth
                select
                label='Sensor'
                value={form.sensorId}
                onChange={(e) =>
                  setForm({
                    ...form,
                    sensorId: e.target.value,
                  })
                }
              >
                {sensors.map((sensor: any) => (
                  <MenuItem
                    key={sensor._id}
                    value={sensor._id}
                  >
                    {sensor.sensorName}
                  </MenuItem>
                ))}
              </TextField>
            </Grid> */}
            <Grid item xs={12} md={5}>
  <TextField
    fullWidth
    select
    label='Sensor'
    value={form.sensorId}
    onChange={(e) =>
      setForm({
        ...form,
        sensorId: e.target.value,
      })
    }
    helperText={
      sensors.length === 0
        ? 'All sensors are already linked with warehouses. Please add a new sensor or unlink an existing one.'
        : ''
    }
  >
    {sensors.length > 0 ? (
      sensors.map((sensor: any) => (
        <MenuItem
          key={sensor._id}
          value={sensor._id}
        >
          {sensor.sensorName}
        </MenuItem>
      ))
    ) : (
      <MenuItem disabled>
        No available sensors
      </MenuItem>
    )}
  </TextField>
</Grid>

            <Grid item xs={12} md={2}>
              <Button
                fullWidth
                variant='contained'
                sx={{ height: '56px' }}
                onClick={create}
              >
                Link
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <div style={{ height: 500 }}>
            <DataGrid
              rows={rows}
              columns={cols}
            />
          </div>
        </CardContent>
      </Card>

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
    </Box>
  )
}

export default WarehouseSensorMappingManagement