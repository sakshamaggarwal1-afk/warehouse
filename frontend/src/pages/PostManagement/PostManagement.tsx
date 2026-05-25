import { useEffect, useState } from "react";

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
  Snackbar,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import MuiAlert from "@mui/material/Alert";

import {
  DataGrid,
  GridColDef,
} from "@mui/x-data-grid";

const API_URL =
  "http://localhost:5000";

const PostManagement = () => {
  const [posts, setPosts] =
    useState<any[]>([]);

  const [error, setError] =
    useState("");

  const [snack, setSnack] =
    useState("");

  const [editOpen, setEditOpen] =
    useState(false);

  const [editId, setEditId] =
    useState("");

  const [form, setForm] =
    useState({
      postNumber: "",
      postName: "",
      latitude: "",
      longitude: "",
    });

  const [editForm, setEditForm] =
    useState<any>({
      postNumber: "",
      postName: "",
      latitude: "",
      longitude: "",
    });

  const loadPosts =
    async () => {
      try {
        const res =
          await fetch(
            `${API_URL}/posts`
          );

        const data =
          await res.json();

        setPosts(
          (data.data || []).map(
            (x: any) => ({
              id: x._id,
              ...x,
            })
          )
        );

        setError("");
      } catch (e: any) {
        setError(
          e?.message ||
            "Failed to load posts"
        );
      }
    };

  useEffect(() => {
    loadPosts();
  }, []);

  const createPost =
    async () => {
      try {
        const res =
          await fetch(
            `${API_URL}/posts`,
            {
              method: "POST",

              headers: {
                "Content-Type":
                  "application/json",
              },

              body: JSON.stringify({
                ...form,

                latitude:
                  Number(
                    form.latitude
                  ),

                longitude:
                  Number(
                    form.longitude
                  ),
              }),
            }
          );

        if (!res.ok) {
          throw new Error(
            "Failed to create post"
          );
        }

        setSnack(
          "Post created successfully"
        );

        setForm({
          postNumber: "",
          postName: "",
          latitude: "",
          longitude: "",
        });

        loadPosts();
      } catch (err: any) {
        setError(err.message);
      }
    };

  const openEdit = (
    row: any
  ) => {
    setEditId(row.id);

    setEditForm({
      postNumber:
        row.postNumber || "",

      postName:
        row.postName || "",

      latitude:
        row.latitude || "",

      longitude:
        row.longitude || "",
    });

    setEditOpen(true);
  };

  const updatePost =
    async () => {
      try {
        const res =
          await fetch(
            `${API_URL}/posts/${editId}`,
            {
              method: "PATCH",

              headers: {
                "Content-Type":
                  "application/json",
              },

              body: JSON.stringify({
                ...editForm,

                latitude:
                  Number(
                    editForm.latitude
                  ),

                longitude:
                  Number(
                    editForm.longitude
                  ),
              }),
            }
          );

        if (!res.ok) {
          throw new Error(
            "Failed to update post"
          );
        }

        setSnack(
          "Post updated successfully"
        );

        setEditOpen(false);

        loadPosts();
      } catch (err: any) {
        setError(err.message);
      }
    };

  const deletePost =
    async (id: string) => {
      if (
        !window.confirm(
          "Delete this post?"
        )
      )
        return;

      try {
        const res =
          await fetch(
            `${API_URL}/posts/${id}`,
            {
              method: "DELETE",
            }
          );

        if (!res.ok) {
          throw new Error(
            "Failed to delete post"
          );
        }

        setSnack(
          "Post deleted successfully"
        );

        loadPosts();
      } catch (err: any) {
        setError(err.message);
      }
    };

  const cols: GridColDef[] = [
    {
      field: "postNumber",
      headerName:
        "Post Number",
      flex: 1,
    },

    {
      field: "postName",
      headerName:
        "Post Name",
      flex: 1,
    },

    {
      field: "latitude",
      headerName:
        "Latitude",
      flex: 1,
    },

    {
      field: "longitude",
      headerName:
        "Longitude",
      flex: 1,
    },

    {
      field: "actions",
      headerName:
        "Actions",
      flex: 1.2,

      sortable: false,

      renderCell: ({ row }) => (
        <Stack
          direction="row"
          spacing={1}
        >
          <Button
            size="small"
            onClick={() =>
              openEdit(row)
            }
          >
            Edit
          </Button>

          <Button
            size="small"
            color="error"
            onClick={() =>
              deletePost(
                row.id
              )
            }
          >
            Delete
          </Button>
        </Stack>
      ),
    },
  ];

  return (
    <Box
      sx={{
        maxWidth: 1700,
        mx: "auto",
        width: "100%",
      }}
    >
      <Typography
        variant="h5"
        mb={2}
      >
        Army Post Management
      </Typography>

      {error && (
        <Alert severity="error">
          {error}
        </Alert>
      )}

      {/* CREATE */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid
            container
            spacing={2}
          >
            <Grid
              item
              xs={12}
              md={3}
            >
              <TextField
                fullWidth
                label="Post Number"
                value={
                  form.postNumber
                }
                onChange={(e) =>
                  setForm({
                    ...form,
                    postNumber:
                      e.target
                        .value,
                  })
                }
              />
            </Grid>

            <Grid
              item
              xs={12}
              md={3}
            >
              <TextField
                fullWidth
                label="Post Name"
                value={
                  form.postName
                }
                onChange={(e) =>
                  setForm({
                    ...form,
                    postName:
                      e.target
                        .value,
                  })
                }
              />
            </Grid>

            <Grid
              item
              xs={12}
              md={2}
            >
              <TextField
                fullWidth
                type="number"
                label="Latitude"
                value={
                  form.latitude
                }
                onChange={(e) =>
                  setForm({
                    ...form,
                    latitude:
                      e.target
                        .value,
                  })
                }
              />
            </Grid>

            <Grid
              item
              xs={12}
              md={2}
            >
              <TextField
                fullWidth
                type="number"
                label="Longitude"
                value={
                  form.longitude
                }
                onChange={(e) =>
                  setForm({
                    ...form,
                    longitude:
                      e.target
                        .value,
                  })
                }
              />
            </Grid>

            <Grid
              item
              xs={12}
              md={2}
            >
              <Button
                fullWidth
                variant="contained"
                sx={{
                  height: "56px",
                }}
                onClick={
                  createPost
                }
              >
                Create Post
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* TABLE */}
      <Card>
        <CardContent>
          <div
            style={{
              height: 550,
            }}
          >
            <DataGrid
              rows={posts}
              columns={cols}
              pageSizeOptions={[
                5,
                10,
                20,
              ]}
            />
          </div>
        </CardContent>
      </Card>

      {/* EDIT */}
      <Dialog
        open={editOpen}
        onClose={() =>
          setEditOpen(false)
        }
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          Edit Post
        </DialogTitle>

        <DialogContent>
          <Grid
            container
            spacing={2}
            sx={{ mt: 0.5 }}
          >
            <Grid
              item
              xs={12}
            >
              <TextField
                fullWidth
                label="Post Number"
                value={
                  editForm.postNumber
                }
                onChange={(e) =>
                  setEditForm({
                    ...editForm,
                    postNumber:
                      e.target
                        .value,
                  })
                }
              />
            </Grid>

            <Grid
              item
              xs={12}
            >
              <TextField
                fullWidth
                label="Post Name"
                value={
                  editForm.postName
                }
                onChange={(e) =>
                  setEditForm({
                    ...editForm,
                    postName:
                      e.target
                        .value,
                  })
                }
              />
            </Grid>

            <Grid
              item
              xs={12}
              md={6}
            >
              <TextField
                fullWidth
                type="number"
                label="Latitude"
                value={
                  editForm.latitude
                }
                onChange={(e) =>
                  setEditForm({
                    ...editForm,
                    latitude:
                      e.target
                        .value,
                  })
                }
              />
            </Grid>

            <Grid
              item
              xs={12}
              md={6}
            >
              <TextField
                fullWidth
                type="number"
                label="Longitude"
                value={
                  editForm.longitude
                }
                onChange={(e) =>
                  setEditForm({
                    ...editForm,
                    longitude:
                      e.target
                        .value,
                  })
                }
              />
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() =>
              setEditOpen(false)
            }
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={
              updatePost
            }
          >
            Update
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={!!snack}
        autoHideDuration={
          2500
        }
        onClose={() =>
          setSnack("")
        }
      >
        <MuiAlert
          severity="success"
          variant="filled"
          onClose={() =>
            setSnack("")
          }
        >
          {snack}
        </MuiAlert>
      </Snackbar>
    </Box>
  );
};

export default PostManagement;