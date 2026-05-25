import { useEffect, useState } from "react";

import {
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  FormControlLabel,
  Grid,
  Stack,
  Typography,
} from "@mui/material";

import MuiAlert from "@mui/material/Alert";

import { DataGrid, GridColDef } from "@mui/x-data-grid";

import { warehouseService } from "../../services/warehouse.service";

const SOS_TYPES = [
  "FIRE",
  "MEDICAL",
  "PANIC",
  "TERROR_ATTACK",
  "EMERGENCY",
];

const WarehouseSOSMapping = () => {
  const [warehouses, setWarehouses] =
    useState<any[]>([]);

  const [selectedWarehouse, setSelectedWarehouse] =
    useState<any>(null);

  const [enabledSOS, setEnabledSOS] =
    useState<string[]>([]);

  const [error, setError] =
    useState("");
    const STORAGE_KEY =
  "warehouse_sos_mapping";

  const loadWarehouses =
    async () => {
      try {
        const data =
          await warehouseService.getWarehouses();

       const apiWarehouses =
  (data.items ||
    data.data ||
    []).map((x: any) => ({
    id: x._id,
    ...x,
  }));

const savedMappings =
  JSON.parse(
    localStorage.getItem(
      STORAGE_KEY
    ) || "[]"
  );

const merged =
  apiWarehouses.map(
    (warehouse: any) => {

      const saved =
        savedMappings.find(
          (x: any) =>
            x.id ===
            warehouse.id
        );

      return {
        ...warehouse,

        enabledSOS:
          saved?.enabledSOS ||
          [],
      };
    }
  );

setWarehouses(merged);
      } catch (e: any) {
        setError(
          e?.message ||
            "Failed to load warehouses"
        );
      }
    };

  useEffect(() => {
    loadWarehouses();
  }, []);

  const toggleSOS = (
    type: string
  ) => {
    if (
      enabledSOS.includes(type)
    ) {
      setEnabledSOS(
        enabledSOS.filter(
          (x) => x !== type
        )
      );
    } else {
      setEnabledSOS([
        ...enabledSOS,
        type,
      ]);
    }
  };

const handleSave =
  async () => {

    const updatedWarehouses =
      warehouses.map((x) =>
        x.id ===
        selectedWarehouse.id
          ? {
              ...x,
              enabledSOS,
            }
          : x
      );

    setWarehouses(
      updatedWarehouses
    );

    localStorage.setItem(
      STORAGE_KEY,

      JSON.stringify(
        updatedWarehouses
      )
    );

    alert(
      "SOS Mapping Updated"
    );
  };

  const cols: GridColDef[] = [
    {
      field: "warehouseNumber",
      headerName:
        "Warehouse No",
      flex: 1,
    },

    {
      field: "warehouseName",
      headerName:
        "Warehouse Name",
      flex: 1,
    },

    {
      field: "warehouseType",
      headerName: "Type",
      flex: 1,
    },

    {
      field: "city",
      headerName: "City",
      flex: 1,
    },

    {
      field: "actions",
      headerName:
        "Add SOS",
      flex: 1.2,

      renderCell: ({ row }) => (
        <Button
          variant="contained"
          onClick={() => {
            setSelectedWarehouse(
              row
            );

            // existing backend data
            setEnabledSOS([
              "FIRE",
              "MEDICAL",
            ]);
          }}
        >
          Add SOS
        </Button>
      ),
    },
  ];

 return (
  <Box
    sx={{
      maxWidth: 1700,
      mx: "auto",
    }}
  >
    <Typography
      variant="h5"
      mb={2}
    >
      Warehouse SOS Mapping
    </Typography>

    {error && (
      <MuiAlert severity="error">
        {error}
      </MuiAlert>
    )}

    {/* CONFIG PANEL TOP */}
    <Card sx={{ mb: 3 }}>
      <CardContent>
        {!selectedWarehouse ? (
          <Typography
            variant="body1"
            color="text.secondary"
          >
            Select a warehouse
            from below table to
            Add SOS.
          </Typography>
        ) : (
          <>
            <Typography
              variant="h6"
              mb={3}
            >
              Add SOS For:
              {" "}
              {
                selectedWarehouse.warehouseName
              }
            </Typography>

            <Grid
              container
              spacing={2}
            >
              {SOS_TYPES.map(
                (type) => (
                  <Grid
                    item
                    xs={12}
                    md={2.4}
                    key={type}
                  >
                    <Card
                      sx={{
                        cursor:
                          "pointer",

                        transition:
                          "0.3s",

                        border:
                          enabledSOS.includes(
                            type
                          )
                            ? "2px solid red"
                            : "1px solid #ccc",

                        background:
                          enabledSOS.includes(
                            type
                          )
                            ? "rgba(255,0,0,0.08)"
                            : "transparent",

                        "&:hover":
                          {
                            transform:
                              "translateY(-4px)",
                          },
                      }}
                      onClick={() =>
                        toggleSOS(
                          type
                        )
                      }
                    >
                      <CardContent>
                        <Stack
                          spacing={2}
                          alignItems="center"
                        >
                          <Typography
                            variant="h6"
                            textAlign="center"
                          >
                            {type}
                          </Typography>

                          <Checkbox
                            checked={enabledSOS.includes(
                              type
                            )}
                          />
                        </Stack>
                      </CardContent>
                    </Card>
                  </Grid>
                )
              )}
            </Grid>

            <Box mt={4}>
              <Button
                variant="contained"
                color="error"
                onClick={
                  handleSave
                }
              >
                Update SOS Mapping
              </Button>
            </Box>
          </>
        )}
      </CardContent>
    </Card>

    {/* TABLE BELOW */}
    <Card>
      <CardContent>
        <Typography
          variant="h6"
          mb={2}
        >
          Warehouses
        </Typography>

        <div
          style={{
            height: 500,
          }}
        >
          <DataGrid
            rows={warehouses}
            columns={cols}
          />
        </div>
      </CardContent>
    </Card>

    <Card sx={{ mt: 3 }}>
  <CardContent>
    <Typography
      variant="h6"
      mb={2}
    >
      Configured SOS Summary
    </Typography>

    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "16px",
      }}
    >
      {warehouses.map(
        (warehouse) => (
          <Card
            key={warehouse.id}
            sx={{
              border:
                "1px solid rgba(255,255,255,0.1)",
            }}
          >
            <CardContent>
              <Grid
                container
                spacing={2}
                alignItems="center"
              >
                <Grid
                  item
                  xs={12}
                  md={4}
                >
                  <Typography variant="h6">
                    {
                      warehouse.warehouseName
                    }
                  </Typography>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                  >
                    {
                      warehouse.warehouseNumber
                    }
                  </Typography>
                </Grid>

                <Grid
                  item
                  xs={12}
                  md={8}
                >
                  <Stack
                    direction="row"
                    spacing={1}
                    flexWrap="wrap"
                  >
                    {(
                      warehouse.enabledSOS ||
                      []
                    ).map(
                      (
                        sos: string
                      ) => (
                        <Box
                          key={sos}
                          sx={{
                            px: 2,
                            py: 1,
                            borderRadius:
                              "20px",

                            background:
                              "rgba(255,0,0,0.15)",

                            border:
                              "1px solid red",

                            fontSize:
                              "13px",

                            fontWeight:
                              600,
                          }}
                        >
                          {sos}
                        </Box>
                      )
                    )}

                    {(!warehouse.enabledSOS ||
                      warehouse
                        .enabledSOS
                        .length ===
                        0) && (
                      <Typography color="text.secondary">
                        No SOS Configured
                      </Typography>
                    )}
                  </Stack>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        )
      )}
    </div>
  </CardContent>
</Card>


  </Box>
);
};

export default WarehouseSOSMapping;