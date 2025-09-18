import React, { useState } from 'react';
import axiosInstance from './axiosInstance'; // Your Axios instance
import {
  Container,
  TextField,
  Button,
  Typography,
  Box,
  Grid,
  Paper,
  Card,
  CardContent,
  CardActions,
  CircularProgress,
  IconButton,
} from '@mui/material';
import { AddCircle, CalendarToday, Delete, Edit, Save, Cancel } from '@mui/icons-material';

const App = () => {
  const [foodName, setFoodName] = useState('');
  const [calories, setCalories] = useState('');
  const [date, setDate] = useState('');
  const [records, setRecords] = useState([]);
  const [totalCalories, setTotalCalories] = useState(0);
  const [loading, setLoading] = useState(false);

  // For editing
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editCalories, setEditCalories] = useState('');

  // Add food
  const handleAddFood = async () => {
    if (!foodName || !calories) {
      alert("Please enter both food name and calories");
      return;
    }
    try {
      setLoading(true);
      await axiosInstance.post('add', { name: foodName, calories: parseInt(calories) });
      setFoodName('');
      setCalories('');
      setLoading(false);
      alert('Food added successfully!');
      // Optionally refetch records if date is selected
      if (date) handleFetchDayRecords();
    } catch (error) {
      setLoading(false);
      alert('Error adding food!');
    }
  };

  // Fetch records for a specific date
  const handleFetchDayRecords = async () => {
    if (!date) {
      alert("Please select a date!");
      return;
    }
    try {
      setLoading(true);
      const response = await axiosInstance.get(`day/${date}`);
      setRecords(response.data.records);
      setTotalCalories(response.data.totalCalories);
      setLoading(false);
      // Reset edit state
      setEditingId(null);
      setEditName('');
      setEditCalories('');
    } catch (error) {
      setLoading(false);
      alert('Error fetching records!');
    }
  };

  // Delete food record
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this entry?")) return;
    try {
      await axiosInstance.delete(`food/${id}`);
      setRecords(records.filter(record => record._id !== id));
      setTotalCalories(totalCalories - records.find(r => r._id === id).calories);
    } catch (error) {
      alert('Failed to delete record!');
    }
  };

  // Start editing a record
  const handleEdit = (record) => {
    setEditingId(record._id);
    setEditName(record.name);
    setEditCalories(record.calories);
  };

  // Cancel editing
  const handleCancelEdit = () => {
    setEditingId(null);
    setEditName('');
    setEditCalories('');
  };

  // Save edited record
  const handleSaveEdit = async (id) => {
    if (!editName || !editCalories) {
      alert("Please enter both food name and calories");
      return;
    }
    try {
      const updated = await axiosInstance.put(`food/${id}`, {
        name: editName,
        calories: Number(editCalories),
      });

      // Update records state
      const updatedRecords = records.map(rec =>
        rec._id === id ? updated.data : rec
      );
      setRecords(updatedRecords);

      // Recalculate total calories
      const total = updatedRecords.reduce((sum, rec) => sum + rec.calories, 0);
      setTotalCalories(total);

      setEditingId(null);
      setEditName('');
      setEditCalories('');
    } catch (error) {
      alert('Failed to update record!');
    }
  };

  return (
    <Container maxWidth="sm" style={{ marginTop: '50px' }}>
      <Typography fontWeight='bold' variant="h3" gutterBottom align="center" color="primary">
        Food Calorie Tracker
      </Typography>

      {/* Add Food Section */}
      <Paper elevation={5} style={{ padding: '20px', backgroundColor: '#f9f9f9' }}>
        <Typography variant="h5" gutterBottom align="center" color="secondary">
          Add Your Food Intake
        </Typography>
        <TextField
          label="Food Name"
          variant="outlined"
          fullWidth
          value={foodName}
          onChange={(e) => setFoodName(e.target.value)}
          style={{ marginBottom: '15px' }}
          InputLabelProps={{ shrink: true }}
        />
        <TextField
          label="Calories"
          type="number"
          variant="outlined"
          fullWidth
          value={calories}
          onChange={(e) => setCalories(e.target.value)}
          style={{ marginBottom: '20px' }}
          InputLabelProps={{ shrink: true }}
        />
        <Button
          variant="contained"
          color="primary"
          fullWidth
          startIcon={<AddCircle />}
          onClick={handleAddFood}
          disabled={loading}
          style={{ marginBottom: '20px' }}
        >
          {loading ? <CircularProgress size={24} color="secondary" /> : 'Add Food'}
        </Button>
      </Paper>

      {/* View Records by Date Section */}
      <Box style={{ marginTop: '30px',padding:'15px', backgroundColor: '#ffffffff' }} boxShadow={5}>
        <Typography variant="h5" color="secondary" gutterBottom align="center">
          View Calories by Date
        </Typography>
        <TextField
          label="Select Date"
          type="date"
          fullWidth
          value={date}
          onChange={(e) => setDate(e.target.value)}
          InputLabelProps={{ shrink: true }}
          style={{ marginBottom: '20px' }}
        />
        <Button
          variant="contained"
          color="secondary"
          fullWidth
          startIcon={<CalendarToday />}
          onClick={handleFetchDayRecords}
          disabled={loading}
        >
          {loading ? <CircularProgress size={24} color="secondary" /> : 'Fetch Records'}
        </Button>
      </Box>

      {/* Display Records */}
      {records.length > 0 && (
        <>
          <Typography variant="h6" align="center" color="primary" style={{ marginTop: '30px' }}>
            Total Calories for {new Date(date).toLocaleDateString()}: {totalCalories}
          </Typography>
          <Grid container spacing={3} style={{ marginTop: '20px' }}>
            {records.map((record) => (
              <Grid item xs={12} sm={6} key={record._id}>
                <Card elevation={3}>
                  <CardContent>
                    {editingId === record._id ? (
                      <>
                        <TextField
                          label="Food Name"
                          variant="outlined"
                          fullWidth
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          style={{ marginBottom: '10px' }}
                          InputLabelProps={{ shrink: true }}
                        />
                        <TextField
                          label="Calories"
                          type="number"
                          variant="outlined"
                          fullWidth
                          value={editCalories}
                          onChange={(e) => setEditCalories(e.target.value)}
                          style={{ marginBottom: '10px' }}
                          InputLabelProps={{ shrink: true }}
                        />
                      </>
                    ) : (
                      <>
                        <Typography variant="h6">{record.name}</Typography>
                        <Typography variant="body2" color="textSecondary">
                          Calories: {record.calories}
                        </Typography>
                      </>
                    )}
                  </CardContent>

                  <CardActions>
                    {editingId === record._id ? (
                      <>
                        <Button
                          color="primary"
                          startIcon={<Save />}
                          onClick={() => handleSaveEdit(record._id)}
                          size="small"
                        >
                          Save
                        </Button>
                        <Button
                          color="secondary"
                          startIcon={<Cancel />}
                          onClick={handleCancelEdit}
                          size="small"
                        >
                          Cancel
                        </Button>
                      </>
                    ) : (
                      <>
                        <IconButton
                          color="primary"
                          aria-label="edit"
                          onClick={() => handleEdit(record)}
                          size="small"
                        >
                          <Edit />
                        </IconButton>
                        <IconButton
                          color="error"
                          aria-label="delete"
                          onClick={() => handleDelete(record._id)}
                          size="small"
                        >
                          <Delete />
                        </IconButton>
                      </>
                    )}
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
        </>
      )}
    </Container>
  );
};

export default App;
