import { useEffect, useState } from "react";

import {
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Grid,
  Stack,
  Typography,
} from "@mui/material";

import MuiAlert from "@mui/material/Alert";

import {
  DataGrid,
  GridColDef,
} from "@mui/x-data-grid";

const SOS_TYPES = [
  "FIRE",
  "MEDICAL",
  "PANIC",
  "TERROR_ATTACK",
  "EMERGENCY",
];

const STORAGE_KEY =
  "post_sos_mapping";

const PostSOSMapping = () => {

  const [posts, setPosts] =
    useState<any[]>([]);

  const [selectedPost, setSelectedPost] =
    useState<any>(null);

  const [enabledSOS, setEnabledSOS] =
    useState<string[]>([]);

  const [error, setError] =
    useState("");

  const loadPosts =
    async () => {

      try {

        const res =
          await fetch(
            "http://localhost:5000/posts"
          );

        const data =
          await res.json();

        const apiPosts =
          (data.data || []).map(
            (x: any) => ({
              id: x._id,
              ...x,
            })
          );

        const savedMappings =
          JSON.parse(
            localStorage.getItem(
              STORAGE_KEY
            ) || "[]"
          );

        const merged =
          apiPosts.map(
            (post: any) => {

              const saved =
                savedMappings.find(
                  (x: any) =>
                    x.id ===
                    post.id
                );

              return {
                ...post,

                enabledSOS:
                  saved?.enabledSOS ||
                  [],
              };
            }
          );

        setPosts(merged);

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

      const updatedPosts =
        posts.map((x) =>
          x.id ===
          selectedPost.id
            ? {
                ...x,
                enabledSOS,
              }
            : x
        );

      setPosts(updatedPosts);

      localStorage.setItem(
        STORAGE_KEY,

        JSON.stringify(
          updatedPosts
        )
      );

      alert(
        "SOS Mapping Updated"
      );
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
        "Add SOS",
      flex: 1.2,

      renderCell: ({ row }) => (
        <Button
          variant="contained"
          onClick={() => {

            setSelectedPost(
              row
            );

            setEnabledSOS(
              row.enabledSOS || []
            );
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
        Post SOS Mapping
      </Typography>

      {error && (
        <MuiAlert severity="error">
          {error}
        </MuiAlert>
      )}

      <Card sx={{ mb: 3 }}>
        <CardContent>

          {!selectedPost ? (

            <Typography
              variant="body1"
              color="text.secondary"
            >
              Select a post
              from below table to
              add SOS.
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
                  selectedPost.postName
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

      <Card>
        <CardContent>
          <Typography
            variant="h6"
            mb={2}
          >
            Army Posts
          </Typography>

          <div
            style={{
              height: 500,
            }}
          >
            <DataGrid
              rows={posts}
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
              flexDirection:
                "column",

              gap: "16px",
            }}
          >
            {posts.map(
              (post) => (
                <Card
                  key={post.id}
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
                            post.postName
                          }
                        </Typography>

                        <Typography
                          variant="body2"
                          color="text.secondary"
                        >
                          {
                            post.postNumber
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
                            post.enabledSOS ||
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

                          {(!post.enabledSOS ||
                            post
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

export default PostSOSMapping;