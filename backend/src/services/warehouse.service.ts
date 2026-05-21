import Warehouse, { IWarehouse } from '../models/warehouse.model'

export const createWarehouseService = async (
  payload: Partial<IWarehouse>
) => {
  const warehouse = new Warehouse(payload)

  return await warehouse.save()
}

export const getAllWarehousesService = async () => {
 return await Warehouse.find({
  status: { $ne: 'INACTIVE' },
}).sort({
  createdAt: -1,
})
}

export const getWarehouseByIdService = async (id: string) => {
  return await Warehouse.findById(id)
}

export const updateWarehouseService = async (
  id: string,
  payload: Partial<IWarehouse>
) => {
  return await Warehouse.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  })
}

export const deleteWarehouseService = async (id: string) => {
  return await Warehouse.findByIdAndUpdate(
    id,
    {
      isActive: false,
      status: 'INACTIVE',
    },
    {
      new: true,
    }
  )
}