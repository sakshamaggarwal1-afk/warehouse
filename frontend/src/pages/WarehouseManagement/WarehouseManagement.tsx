import { useEffect, useMemo, useState } from 'react'
import { Country, State, City } from 'country-state-city'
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

import { warehouseService } from '../../services/warehouse.service'

const WarehouseManagement = () => {
      const [form, setForm] = useState({
    warehouseNumber: '',
    warehouseName: '',
    warehouseType: '',

    length: '',
    width: '',
    height: '',

    address: '',
    city: '',
    state: '',
    country: 'IN',
    pincode: '',

    status: 'ACTIVE',

    remarks: '',

    createdBy: 'admin',
  })

  const [rows, setRows] = useState<any[]>([])

  const [error, setError] = useState('')

  const [snack, setSnack] = useState('')

  const [editOpen, setEditOpen] = useState(false)

  const [editId, setEditId] = useState('')
  const [editForm, setEditForm] = useState<any>({})




  const load = async () => {
    try {
      const data = await warehouseService.getWarehouses()

      setRows(
        (data.items || data.data || []).map((x: any) => ({
          id: x._id,
          ...x,
        }))
      )

      setError('')
    } catch (e: any) {
      setError(e?.error_message || 'Failed to load warehouses')
    }
  }

  useEffect(() => {
    load()
  }, [])

  const countries = useMemo(
  () => Country.getAllCountries(),
  []
)

const createStates = useMemo(() => {
  return form.country
    ? State.getStatesOfCountry(form.country)
    : []
}, [form.country])

const createCities = useMemo(() => {
  return form.country && form.state
    ? City.getCitiesOfState(
        form.country,
        form.state
      )
    : []
}, [form.country, form.state])

const editStates = useMemo(() => {
  return editForm.country
    ? State.getStatesOfCountry(editForm.country)
    : []
}, [editForm.country])

const editCities = useMemo(() => {
  return editForm.country && editForm.state
    ? City.getCitiesOfState(
        editForm.country,
        editForm.state
      )
    : []
}, [editForm.country, editForm.state])

  const create = async () => {
    await warehouseService.createWarehouse({
      ...form,

      length: Number(form.length),
      width: Number(form.width),
      height: Number(form.height),

      createdLocalDateTime: new Date(),

      createdUtcDateTime: new Date(),

      createdTimezone: 'Asia/Calcutta',

      createdOffset: '+05:30',
    })

    setSnack('Warehouse created successfully')

    setForm({
      warehouseNumber: '',
      warehouseName: '',
      warehouseType: '',

      length: '',
      width: '',
      height: '',

      address: '',
      city: '',
      state: '',
      country: 'IN',
      pincode: '',

      status: 'ACTIVE',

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
    await warehouseService.updateWarehouse(editId, editForm)

    setEditOpen(false)

    setSnack('Warehouse updated successfully')

    load()
  }

  const onDelete = async (id: string) => {
    if (!window.confirm('Delete this warehouse?')) return

    await warehouseService.deleteWarehouse(id)

    setSnack('Warehouse deleted successfully')

    load()
  }

  const cols: GridColDef[] = [
    {
      field: 'warehouseNumber',
      headerName: 'Warehouse No',
      flex: 1,
    },

    {
      field: 'warehouseName',
      headerName: 'Warehouse Name',
      flex: 1,
    },

    {
      field: 'warehouseType',
      headerName: 'Type',
      flex: 1,
    },

    {
      field: 'totalArea',
      headerName: 'Area',
      flex: 1,
    },

    {
      field: 'totalVolume',
      headerName: 'Volume',
      flex: 1,
    },

    {
      field: 'city',
      headerName: 'City',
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
          <Button size='small' onClick={() => openEdit(row)}>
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
        Warehouse Management
      </Typography>

      {error && <Alert severity='error'>{error}</Alert>}

      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label='Warehouse Number'
                value={form.warehouseNumber}
                onChange={(e) =>
                  setForm({
                    ...form,
                    warehouseNumber: e.target.value,
                  })
                }
              />
            </Grid>

            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label='Warehouse Name'
                value={form.warehouseName}
                onChange={(e) =>
                  setForm({
                    ...form,
                    warehouseName: e.target.value,
                  })
                }
              />
            </Grid>

            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label='Warehouse Type'
                value={form.warehouseType}
                onChange={(e) =>
                  setForm({
                    ...form,
                    warehouseType: e.target.value,
                  })
                }
              />
            </Grid>

            <Grid item xs={12} md={2}>
              <TextField
                fullWidth
                label='Length'
                value={form.length}
                onChange={(e) =>
                  setForm({
                    ...form,
                    length: e.target.value,
                  })
                }
              />
            </Grid>

            <Grid item xs={12} md={2}>
              <TextField
                fullWidth
                label='Width'
                value={form.width}
                onChange={(e) =>
                  setForm({
                    ...form,
                    width: e.target.value,
                  })
                }
              />
            </Grid>

            <Grid item xs={12} md={2}>
              <TextField
                fullWidth
                label='Height'
                value={form.height}
                onChange={(e) =>
                  setForm({
                    ...form,
                    height: e.target.value,
                  })
                }
              />
            </Grid>

           <Grid item xs={12} md={3}>
  <TextField
    fullWidth
    select
    label='Country'
    value={form.country}
    onChange={(e) =>
      setForm({
        ...form,
        country: e.target.value,
        state: '',
        city: '',
      })
    }
  >
    {countries.map((country) => (
      <MenuItem
        key={country.isoCode}
        value={country.isoCode}
      >
        {country.name}
      </MenuItem>
    ))}
  </TextField>
</Grid>

{createStates.length > 0 ? (
  <Grid item xs={12} md={3}>
    <TextField
      fullWidth
      select
      label='State'
      value={form.state}
      onChange={(e) =>
        setForm({
          ...form,
          state: e.target.value,
          city: '',
        })
      }
    >
      {createStates.map((state) => (
        <MenuItem
          key={state.isoCode}
          value={state.isoCode}
        >
          {state.name}
        </MenuItem>
      ))}
    </TextField>
  </Grid>
) : (
  <Grid item xs={12} md={3}>
    <TextField
      fullWidth
      label='State'
      value={form.state}
      onChange={(e) =>
        setForm({
          ...form,
          state: e.target.value,
        })
      }
      helperText='No states available. Type manually or leave blank.'
    />
  </Grid>
)}

{createCities.length > 0 ? (
  <Grid item xs={12} md={3}>
    <TextField
      fullWidth
      select
      label='City'
      value={form.city}
      onChange={(e) =>
        setForm({
          ...form,
          city: e.target.value,
        })
      }
    >
      {createCities.map((city) => (
        <MenuItem
          key={city.name}
          value={city.name}
        >
          {city.name}
        </MenuItem>
      ))}
    </TextField>
  </Grid>
) : (
  <Grid item xs={12} md={3}>
    <TextField
      fullWidth
      label='City'
      value={form.city}
      onChange={(e) =>
        setForm({
          ...form,
          city: e.target.value,
        })
      }
      helperText='No cities available. Type manually or leave blank.'
    />
  </Grid>
)}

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

                <MenuItem value='EMERGENCY'>
                  EMERGENCY
                </MenuItem>
              </TextField>
            </Grid>

            <Grid item xs={12} md={3}>
              <Button
                fullWidth
                variant='contained'
                sx={{ height: '56px' }}
                onClick={create}
              >
                Create Warehouse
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
        <DialogTitle>Edit Warehouse</DialogTitle>

        <DialogContent>
  <Grid container spacing={2} sx={{ mt: 0.5 }}>
    <Grid item xs={12} md={6}>
      <TextField
        fullWidth
        label='Warehouse Number'
        value={editForm.warehouseNumber || ''}
        onChange={(e) =>
          setEditForm({
            ...editForm,
            warehouseNumber: e.target.value,
          })
        }
      />
    </Grid>

    <Grid item xs={12} md={6}>
      <TextField
        fullWidth
        label='Warehouse Name'
        value={editForm.warehouseName || ''}
        onChange={(e) =>
          setEditForm({
            ...editForm,
            warehouseName: e.target.value,
          })
        }
      />
    </Grid>

    <Grid item xs={12} md={6}>
      <TextField
        fullWidth
        label='Warehouse Type'
        value={editForm.warehouseType || ''}
        onChange={(e) =>
          setEditForm({
            ...editForm,
            warehouseType: e.target.value,
          })
        }
      />
    </Grid>

    <Grid item xs={12} md={4}>
      <TextField
        fullWidth
        label='Length'
        value={editForm.length || ''}
        onChange={(e) =>
          setEditForm({
            ...editForm,
            length: e.target.value,
          })
        }
      />
    </Grid>

    <Grid item xs={12} md={4}>
      <TextField
        fullWidth
        label='Width'
        value={editForm.width || ''}
        onChange={(e) =>
          setEditForm({
            ...editForm,
            width: e.target.value,
          })
        }
      />
    </Grid>

    <Grid item xs={12} md={4}>
      <TextField
        fullWidth
        label='Height'
        value={editForm.height || ''}
        onChange={(e) =>
          setEditForm({
            ...editForm,
            height: e.target.value,
          })
        }
      />
    </Grid>

    <Grid item xs={12} md={6}>
      <TextField
        fullWidth
        label='Address'
        value={editForm.address || ''}
        onChange={(e) =>
          setEditForm({
            ...editForm,
            address: e.target.value,
          })
        }
      />
    </Grid>

    <Grid item xs={12} md={6}>
  <TextField
    fullWidth
    select
    label='Country'
    value={editForm.country || ''}
    onChange={(e) =>
      setEditForm({
        ...editForm,
        country: e.target.value,
        state: '',
        city: '',
      })
    }
  >
    {countries.map((country) => (
      <MenuItem
        key={country.isoCode}
        value={country.isoCode}
      >
        {country.name}
      </MenuItem>
    ))}
  </TextField>
</Grid>

{editStates.length > 0 ? (
  <Grid item xs={12} md={6}>
    <TextField
      fullWidth
      select
      label='State'
      value={editForm.state || ''}
      onChange={(e) =>
        setEditForm({
          ...editForm,
          state: e.target.value,
          city: '',
        })
      }
    >
      {editStates.map((state) => (
        <MenuItem
          key={state.isoCode}
          value={state.isoCode}
        >
          {state.name}
        </MenuItem>
      ))}
    </TextField>
  </Grid>
) : (
  <Grid item xs={12} md={6}>
    <TextField
      fullWidth
      label='State'
      value={editForm.state || ''}
      onChange={(e) =>
        setEditForm({
          ...editForm,
          state: e.target.value,
        })
      }
      helperText='No states available. Type manually or leave blank.'
    />
  </Grid>
)}

{editCities.length > 0 ? (
  <Grid item xs={12} md={6}>
    <TextField
      fullWidth
      select
      label='City'
      value={editForm.city || ''}
      onChange={(e) =>
        setEditForm({
          ...editForm,
          city: e.target.value,
        })
      }
    >
      {editCities.map((city) => (
        <MenuItem
          key={city.name}
          value={city.name}
        >
          {city.name}
        </MenuItem>
      ))}
    </TextField>
  </Grid>
) : (
  <Grid item xs={12} md={6}>
    <TextField
      fullWidth
      label='City'
      value={editForm.city || ''}
      onChange={(e) =>
        setEditForm({
          ...editForm,
          city: e.target.value,
        })
      }
      helperText='No cities available. Type manually or leave blank.'
    />
  </Grid>
)}

    <Grid item xs={12} md={6}>
      <TextField
        fullWidth
        label='Pincode'
        value={editForm.pincode || ''}
        onChange={(e) =>
          setEditForm({
            ...editForm,
            pincode: e.target.value,
          })
        }
      />
    </Grid>

    <Grid item xs={12} md={6}>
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

        <MenuItem value='EMERGENCY'>
          EMERGENCY
        </MenuItem>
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
    </Box>
  )
}

export default WarehouseManagement