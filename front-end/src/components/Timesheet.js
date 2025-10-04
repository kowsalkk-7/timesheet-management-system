import React, { useState, useEffect, useMemo } from "react";
import {
  Container,
  Card,
  Row,
  Col,
  Button,
  Modal,
  Form,
  Alert,
  ButtonGroup,
} from "react-bootstrap";
import { DataGrid, GridActionsCellItem, GridToolbar } from "@mui/x-data-grid";
import {
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from "@mui/material";
import { motion } from "framer-motion";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import {
  FiClock,
  FiPlus,
  FiUpload,
  FiDownload,
  FiTrash2,
  FiEdit,
  FiSave,
  FiXCircle,
} from "react-icons/fi";

import { useTimesheet } from "../hooks/useTimesheet";
import { useTimesheetFilters } from "../hooks/useTimesheetFilters";
import { useTimesheetGrid } from "../hooks/useTimesheetGrid";
import SelectEditInputCell from "../hooks/SelectEditInputCell";
import {
  exportToExcel,
  getInitialFormState,
  validateManualEntry,
} from "../utils/timesheetHelpers";

const DATA_GRID_STYLING = {
  "& .MuiDataGrid-columnHeaders": {
    backgroundColor: "#e9ecef",
    fontWeight: "bold",
    borderBottom: "2px solid #007bff",
  },
  "& .MuiDataGrid-cell": {
    borderBottom: "1px dotted #e0e0e0",
  },
  "& .MuiDataGrid-row.Mui-even": {
    backgroundColor: "#f9f9f9",
  },
  "& .MuiDataGrid-row:hover": {
    backgroundColor: "#eef4ff",
    cursor: "pointer",
  },
  "& .MuiDataGrid-toolbarContainer": {
    borderBottom: "1px solid #dee2e6",
    padding: "8px",
  },
  "& .MuiDataGrid-footerContainer": {
    borderTop: "1px solid #dee2e6",
    backgroundColor: "#f8f9fa",
    minHeight: "52px",
    "& .MuiTablePagination-root": {
      "& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows":
        {
          marginBottom: 0,
          fontSize: "0.875rem",
        },
      "& .MuiTablePagination-actions": {
        marginRight: "8px",
      },
    },
    "& .MuiDataGrid-selectedRowCount": {
      fontSize: "0.875rem",
      color: "#6c757d",
    },
  },
  border: "1px solid #dee2e6",
  borderRadius: "12px",
  boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)",
};

export default function Timesheet() {
  const {
    timesheets,
    loading,
    error,
    fileData,
    fileErrors,
    isUploading,
    handleFileUpload,
    handleBatchUpload,
    addTimesheetEntry,
    updateTimesheetEntry,
    deleteTimesheetEntry,
    clearFileData,
    refetch,
    initialFetchRef,
  } = useTimesheet();
  useEffect(() => {
    if (!initialFetchRef.current) {
      refetch();
      initialFetchRef.current = true;
    }
  }, [refetch, initialFetchRef]);

  useEffect(() => {
    if (error) {
      toast.error(`API Error: ${error}`, { position: "top-right" });
    }
  }, [error]);

  const { filters, setFilters, filterOptions, rows } =
    useTimesheetFilters(timesheets);

  const {
    rowModesModel,
    setRowModesModel,
    handleEditClick,
    handleSaveClick,
    handleCancelClick,
    processRowUpdate,
    handleProcessRowUpdateError,
    DUMMY_NAMES,
    DUMMY_COMPANIES,
  } = useTimesheetGrid(updateTimesheetEntry);

  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(getInitialFormState());

  useEffect(() => {
    refetch();
  }, [refetch]);

  useEffect(() => {
    if (error) {
      toast.error(`API Error: ${error}`, { position: "top-right" });
    }
  }, [error]);

  const handleDeleteClick = (id) => () => {
    if (
      window.confirm("Are you sure you want to delete this timesheet entry?")
    ) {
      deleteTimesheetEntry(id)
        .then(() => {
          toast.success("Timesheet entry deleted successfully! 👋", {
            position: "top-right",
          });
        })
        .catch((error) => {
          toast.error(`Failed to delete: ${error.message || "API Error"}`, {
            position: "top-right",
          });
        });
    }
  };

  const handleFileUploadWrapper = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const result = await handleFileUpload(file);
      toast.info(`Parsed file: ${result.validRows} valid rows found.`, {
        position: "top-right",
      });
    } catch (error) {
      toast.error(`File parsing failed.`, { position: "top-right" });
    }
  };

  const handleAddManual = async () => {
    const errors = validateManualEntry(form);
    if (errors.length > 0) {
      toast.warn(`Please fill out all fields: ${errors.join(", ")}`, {
        position: "top-right",
      });
      return;
    }

    try {
      await addTimesheetEntry(form);
      toast.success("Manual timesheet entry added!", {
        position: "top-right",
      });
      setForm(getInitialFormState());
      setShowModal(false);
    } catch (error) {
      toast.error(`Failed to add entry: ${error.message || "API Error"}`, {
        position: "top-right",
      });
    }
  };

  const handleUploadSubmit = async () => {
    try {
      const results = await handleBatchUpload();
      toast.success(`${results.length} records successfully added!`, {
        position: "top-right",
      });
      setShowModal(false);
    } catch (error) {
      toast.error(`Batch upload failed: ${error.message}`, {
        position: "top-right",
      });
    }
  };

  const handleModalClose = () => {
    clearFileData();
    setShowModal(false);
  };

  const columns = useMemo(
    () => [
      {
        field: "name",
        headerName: "Employee Name",
        flex: 1.5,
        minWidth: 150,
        editable: true,
        renderEditCell: (params) => (
          <SelectEditInputCell {...params} options={DUMMY_NAMES} />
        ),
      },
      {
        field: "company",
        headerName: "Client/Company",
        flex: 1.5,
        minWidth: 150,
        editable: true,
        renderEditCell: (params) => (
          <SelectEditInputCell {...params} options={DUMMY_COMPANIES} />
        ),
      },
      {
        field: "punch_in",
        headerName: "Punch In",
        flex: 0.8,
        minWidth: 100,
        editable: true,
        type: "string",
      },
      {
        field: "punch_out",
        headerName: "Punch Out",
        flex: 0.8,
        minWidth: 100,
        editable: true,
        type: "string",
      },
      {
        field: "total_hours",
        headerName: "Total Hours",
        flex: 0.8,
        minWidth: 120,
        editable: true,
        type: "number",
        valueFormatter: (value) => `${value}h`,
      },
      {
        field: "date",
        headerName: "Date",
        flex: 1,
        minWidth: 120,
        editable: true,
        type: "date",
        valueGetter: (value) => (value ? new Date(value) : null),
        renderEditCell: (params) => (
          <TextField
            value={params.value ? params.value.toISOString().slice(0, 10) : ""}
            onChange={(e) => {
              const dateValue = e.target.value
                ? new Date(e.target.value)
                : null;
              params.api.setEditCellValue({
                id: params.id,
                field: params.field,
                value: dateValue,
              });
            }}
            type="date"
            size="small"
            fullWidth
            variant="standard"
            InputLabelProps={{ shrink: true }}
            sx={{
              px: 1,
              height: "100%",
              "& .MuiInputBase-input": {
                py: 1.5,
              },
            }}
          />
        ),
      },
      {
        field: "actions",
        type: "actions",
        headerName: "Actions",
        width: 100,
        cellClassName: "actions",
        getActions: ({ id }) => {
          const isInEditMode = rowModesModel[id]?.mode === "edit";

          if (isInEditMode) {
            return [
              <GridActionsCellItem
                icon={<FiSave />}
                label="Save"
                onClick={handleSaveClick(id)}
                color="primary"
                title="Save Changes"
              />,
              <GridActionsCellItem
                icon={<FiXCircle />}
                label="Cancel"
                className="text-danger"
                onClick={handleCancelClick(id)}
                color="inherit"
                title="Cancel Edit"
              />,
            ];
          }

          return [
            <GridActionsCellItem
              icon={<FiEdit />}
              label="Edit"
              className="text-primary"
              onClick={handleEditClick(id)}
              color="inherit"
              title="Edit Entry"
            />,
            <GridActionsCellItem
              icon={<FiTrash2 />}
              label="Delete"
              onClick={handleDeleteClick(id)}
              className="text-danger"
              color="inherit"
              title="Delete Entry"
            />,
          ];
        },
      },
    ],
    [rowModesModel, DUMMY_NAMES, DUMMY_COMPANIES]
  );

  return (
    <Container className="my-5">
      <ToastContainer />

      <motion.header
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, type: "spring", stiffness: 100 }}
        className="mb-5"
      >
        <h1 className="text-center display-4 fw-bold text-primary mb-1">
          <FiClock className="me-3" style={{ fontSize: "1.2em" }} />
          Timesheet Management Dashboard
        </h1>
        <p className="text-center text-muted fs-6">
          Effortlessly track and manage employee work records.
        </p>
      </motion.header>

      <Card
        className="p-4 shadow-xl border-0"
        as={motion.div}
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8 }}
      >
        <Row className="align-items-center mb-4 g-3">
          <Col lg={4} className="d-flex align-items-center">
            <h4 className="mb-0 text-dark fw-bold">Timesheet Records</h4>
            <span className="badge bg-primary ms-3 shadow-sm">
              {rows.length} Entries
            </span>
          </Col>

          <Col lg={6}>
            <Row className="g-3">
              <Col md={4}>
                <FormControl fullWidth size="small">
                  <InputLabel>Filter by Name</InputLabel>
                  <Select
                    label="Filter by Name"
                    value={filters.name}
                    onChange={(e) =>
                      setFilters({ ...filters, name: e.target.value })
                    }
                    sx={{ borderRadius: "8px" }}
                  >
                    <MenuItem value="">-- All Names --</MenuItem>
                    {filterOptions.names.map((name) => (
                      <MenuItem key={name} value={name}>
                        {name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Col>
              <Col md={4}>
                <FormControl fullWidth size="small">
                  <InputLabel>Filter by Company</InputLabel>
                  <Select
                    label="Filter by Company"
                    value={filters.company}
                    onChange={(e) =>
                      setFilters({ ...filters, company: e.target.value })
                    }
                    sx={{ borderRadius: "8px" }}
                  >
                    <MenuItem value="">-- All Companies --</MenuItem>
                    {filterOptions.companies.map((comp) => (
                      <MenuItem key={comp} value={comp}>
                        {comp}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Col>
              <Col md={4}>
                <TextField
                  fullWidth
                  size="small"
                  label="Filter by Date"
                  type="date"
                  value={filters.date}
                  onChange={(e) =>
                    setFilters({ ...filters, date: e.target.value })
                  }
                  InputLabelProps={{ shrink: true }}
                  sx={{
                    borderRadius: "8px",
                    "& .MuiOutlinedInput-root": { borderRadius: "8px" },
                  }}
                />
              </Col>
            </Row>
          </Col>

          <Col lg={2} className="d-flex justify-content-end">
            <ButtonGroup>
              <Button
                variant="outline-primary"
                onClick={() => exportToExcel(rows)}
                size="sm"
                title="Export to Excel"
                className="shadow-sm border-0"
              >
                <FiDownload className="me-1" /> Export
              </Button>
              <Button
                variant="primary"
                onClick={() => setShowModal(true)}
                size="sm"
                title="Add New Entry"
                className="shadow-sm"
              >
                <FiPlus /> Add
              </Button>
            </ButtonGroup>
          </Col>
        </Row>

        <motion.div
          style={{ height: 500, width: "100%" }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <DataGrid
            rows={rows}
            columns={columns}
            loading={loading}
            pageSizeOptions={[10, 25, 50]}
            initialState={{
              pagination: { paginationModel: { pageSize: 10 } },
            }}
            disableRowSelectionOnClick
            editMode="row"
            rowModesModel={rowModesModel}
            onRowModesModelChange={setRowModesModel}
            processRowUpdate={processRowUpdate}
            onProcessRowUpdateError={handleProcessRowUpdateError}
            sx={DATA_GRID_STYLING}
            slots={{ toolbar: GridToolbar }}
            slotProps={{
              toolbar: {
                showQuickFilter: true,
                quickFilterProps: { debounceMs: 500 },
              },
            }}
          />
        </motion.div>
      </Card>

      <Modal show={showModal} onHide={handleModalClose} size="lg" centered>
        <Modal.Header closeButton className="bg-primary text-white border-0">
          <Modal.Title className="fw-bold">
            <FiPlus className="me-2" /> Add New Timesheet Entry
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-4">
          <Row>
            <Col md={6} className="border-end pe-4">
              <h5 className="mb-4 text-primary fw-bold">Manual Entry</h5>
              <Form>
                <Form.Group className="mb-3">
                  <Form.Label className="small fw-semibold">Name</Form.Label>
                  <Form.Select
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                    className="shadow-sm"
                  >
                    <option value="">Select Name</option>
                    {DUMMY_NAMES.map((emp) => (
                      <option key={emp} value={emp}>
                        {emp}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label className="small fw-semibold">Company</Form.Label>
                  <Form.Select
                    value={form.company}
                    onChange={(e) =>
                      setForm({ ...form, company: e.target.value })
                    }
                    required
                    className="shadow-sm"
                  >
                    <option value="">Select Company</option>
                    {DUMMY_COMPANIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label className="small fw-semibold">Date</Form.Label>
                  <Form.Control
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    required
                    className="shadow-sm"
                  />
                </Form.Group>

                <Row>
                  <Col>
                    <Form.Group className="mb-3">
                      <Form.Label className="small fw-semibold">
                        Punch In
                      </Form.Label>
                      <Form.Control
                        type="time"
                        value={form.punch_in}
                        onChange={(e) =>
                          setForm({ ...form, punch_in: e.target.value })
                        }
                        required
                        className="shadow-sm"
                      />
                    </Form.Group>
                  </Col>
                  <Col>
                    <Form.Group className="mb-3">
                      <Form.Label className="small fw-semibold">
                        Punch Out
                      </Form.Label>
                      <Form.Control
                        type="time"
                        value={form.punch_out}
                        onChange={(e) =>
                          setForm({ ...form, punch_out: e.target.value })
                        }
                        required
                        className="shadow-sm"
                      />
                    </Form.Group>
                  </Col>
                  <Col>
                    <Form.Group className="mb-3">
                      <Form.Label className="small fw-semibold">
                        Total Hours
                      </Form.Label>
                      <Form.Control
                        type="number"
                        step="0.1"
                        value={form.total_hours}
                        onChange={(e) =>
                          setForm({ ...form, total_hours: e.target.value })
                        }
                        required
                        className="shadow-sm"
                      />
                    </Form.Group>
                  </Col>
                </Row>
              </Form>
            </Col>

            <Col md={6} className="ps-4">
              <h5 className="mb-4 text-success fw-bold">
                <FiUpload className="me-1" /> File Upload (CSV/Excel)
              </h5>
              <p className="text-muted small border-start border-3 border-success ps-2 py-1">
                Upload a file with columns: **Name, Company, Punch In, Punch
                Out, Total Hours, Date**.
              </p>
              <Form.Group className="mb-3">
                <Form.Control
                  type="file"
                  accept=".csv, .xlsx, .xls"
                  onChange={handleFileUploadWrapper}
                  className="shadow-sm"
                />
              </Form.Group>

              {fileErrors.length > 0 && (
                <Alert variant="danger" className="mt-3 shadow-sm">
                  <h6 className="alert-heading small fw-bold">
                    Validation Errors:
                  </h6>
                  <ul className="mb-0 small ps-3">
                    {fileErrors.map((err, i) => (
                      <li key={i}>{err}</li>
                    ))}
                  </ul>
                </Alert>
              )}
              {fileData.length > 0 && (
                <Alert variant="success" className="mt-3 shadow-sm">
                  <h6 className="alert-heading small fw-bold">
                    {fileData.length} Valid Records Ready to Upload.
                  </h6>
                  <p className="mb-0 small">
                    Click 'Upload File' to submit these records to the server.
                  </p>
                </Alert>
              )}
            </Col>
          </Row>
        </Modal.Body>
        <Modal.Footer className="justify-content-between border-top">
          <Button
            variant="secondary"
            onClick={handleModalClose}
            className="shadow-sm"
          >
            Close
          </Button>

          <div>
            {fileData.length > 0 && (
              <Button
                variant="success"
                onClick={handleUploadSubmit}
                disabled={isUploading || fileErrors.length > 0}
                className="me-2 shadow-sm"
              >
                {isUploading ? (
                  "Uploading..."
                ) : (
                  <>
                    <FiUpload className="me-1" /> Upload File ({fileData.length}
                    )
                  </>
                )}
              </Button>
            )}
            <Button
              variant="primary"
              onClick={handleAddManual}
              className="shadow-sm"
            >
              <FiPlus className="me-1" /> Add Manually
            </Button>
          </div>
        </Modal.Footer>
      </Modal>
    </Container>
  );
}
