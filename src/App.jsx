/** @jsxImportSource @emotion/react */
import { css } from "@emotion/react";
import React, { useState, useEffect } from "react";
import { Box, Button, Grid2 } from "@mui/material";
import dataUrl from "/data.json?url";
import usersUrl from "/users.json?url";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import Timeline from "./components/timeline_model_and_view";
import TimelineChart from "./components/TimelineChart";

let timeLineObject;

function App() {
	const [viewFrame, setViewFrame] = useState("1 Month"); // Default view is 1 Month, can be changed to 1 Week, 2 Week, 1 Day, 2 Day
	const [viewDate, setViewDate] = useState(new Date());
	const [chartData, setChartData] = useState([]);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState(null);

	// Fetch data when the component mounts
	useEffect(() => {
		Promise.all([
			fetch(dataUrl).then((response) => {
				if (!response.ok) {
					throw new Error("Failed to fetch data");
				}
				return response.json();
			}),
			fetch(usersUrl).then((response) => {
				if (!response.ok) {
					throw new Error("Failed to fetch users");
				}
				return response.json();
			}),
		])
			.then(([data, users]) => {
				timeLineObject = new Timeline(data, users);
				timeLineObject.filterTasksByTimeFrame(viewFrame); // Default
				console.log("Calculated chart data");
				setChartData(timeLineObject.calChartData());
				setIsLoading(false);
			})
			.catch((error) => {
				setError(error);
				setIsLoading(false);
			});
	}, []);

	useEffect(() => {
		if (timeLineObject) {
			console.log("Calculated Chart data");
			timeLineObject.filterTasksByTimeFrame(viewFrame);
			setChartData(timeLineObject.calChartData());
		}
	}, [viewFrame, viewDate]);

	if (isLoading) return <div>Loading...</div>;
	if (error) return <div>Error loading data: {error.message}</div>;

	return (
		// Keep them in center
		<div
			css={css`
				display: flex;
				flex-direction: column;
				justify-content: center;
				align-items: center;
				margin: 0 4vw;
			`}>
			<Box
				sx={{
					display: "flex",
					justifyContent: { md: "space-between", sm: "space-between" },
					flexDirection: { xs: "column", sm: "row", md: "row" },
					width: "100%",
				}}>
				<Grid2 margin={1} container rowSpacing={{ xs: 1, sm: 1, md: 1 }} columnSpacing={{ xs: 0.5, sm: 0.6, md: 1 }}>
					<Grid2>
						<DateButton
							label="Today"
							onClick={() => {
								timeLineObject.resetViewDate();
								console.log("Calculated Chart data");
								setViewDate(timeLineObject.viewDate);
							}}
						/>
					</Grid2>
					<Grid2>
						<DateButton
							label={
								<ArrowBackIosNewIcon
									sx={{
										fontSize: { xs: "0.75rem", sm: "1rem", md: "1.8rem" },
									}}
								/>
							}
							onClick={() => {
								timeLineObject.previousDate();
								console.log("Calculated Chart data");
								setChartData(timeLineObject.calChartData());
							}}
						/>
					</Grid2>
					<Grid2>
						<DateButton
							label={
								<ArrowForwardIosIcon
									sx={{
										fontSize: { xs: "0.75rem", sm: "1rem", md: "1.8rem" },
									}}
								/>
							}
							onClick={() => {
								timeLineObject.nextDate();
								console.log("Calculated Chart data");
								setChartData(timeLineObject.calChartData());
							}}
						/>
					</Grid2>
				</Grid2>
				<Box margin={1}>
					<ButtonRadioGroup viewFrame={viewFrame} setViewFrame={setViewFrame} />
				</Box>
			</Box>
			<div
				css={css`
					//copy the style
					width: 100%;
					height: max-content;
					overflow-x: scroll;

					//hide scroll bar
					-ms-overflow-style: none; /* IE and Edge */
					scrollbar-width: none; /* Firefox */
					&::-webkit-scrollbar {
						display: none;
					}
				`}>
				<TimelineChart data={chartData} />
			</div>
		</div>
	);
}

const DateButton = ({ label, onClick }) => (
	<Button
		onClick={onClick}
		variant="contained"
		color="outline"
		sx={{
			border: "1px solid #1976d2",
			borderRadius: 0,
			color: "#1976d2",
			paddingX: { xs: "8px", sm: "12px", md: "16px" },
			fontSize: { xs: "0.5rem", sm: "0.6rem", md: "1rem" },
		}}>
		{label}
	</Button>
);

const ButtonRadioGroup = ({ viewFrame, setViewFrame }) => {
	const handleSelection = (value) => {
		setViewFrame(value);
	};

	return (
		<Grid2 container rowSpacing={{ xs: 0, sm: 0, md: 0 }} columnSpacing={{ xs: 0, sm: 0, md: 0 }}>
			{["1 Day", "2 Days", "1 Week", "2 Weeks", "1 Month"].map((option) => (
				<Grid2>
					<Button
						key={option}
						variant={viewFrame === option ? "contained" : "outlined"}
						color={viewFrame === option ? "primary" : "default"}
						onClick={() => handleSelection(option)}
						sx={{
							border: viewFrame === option ? "1px solid #1976d2" : "1px solid #1976d2",
							borderRadius: 0,
							paddingX: { xs: "8px", sm: "12px", md: "16px" },
							color: viewFrame === option ? "#fff" : "#1976d2",
							fontSize: { xs: "0.5rem", sm: "0.6rem", md: "1rem" },
						}}>
						{option}
					</Button>
				</Grid2>
			))}
		</Grid2>
	);
};

export default App;
