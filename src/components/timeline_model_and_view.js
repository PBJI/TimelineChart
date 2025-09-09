// A class to ensure we have the right fiters and views for the data that is used to create the timeline chart.

export default class Timeline {
	constructor(data, users) {
		this.data = data;
		this.users = users.users.reduce((acc, curr) => {
			acc[curr.id] = curr.name;
			return acc;
		}, {});
		this.layers = this.data.layers;
		this.finalSchedule = this.data.finalSchedule;
		this.overrideLayer = this.data.overrideLayer;
		this.transformedLayers;
		this.today = new Date("2022-10-01 08:00"); // Will set the date to the earliest task date.
		this.viewDate = null // Kept to track date in current view.
		this.viewFrame = null; // Kept to track the current view frame.
		this.#sortLayers(); // Sorts the fetched layer data for convenience, task wise and number wise
		this.#sortFinalLayer(); // Sorts task wise
		this.#sortOverrideLayer(); // Sorts task wise
	}

	calChartData() {
		let grid = [];
		let majorGrid = [];
		let rectangles = [];
		let rowCount = this.layers.length + 5;

		let dateTitle = "";
		const createRectangles = (layer, y, divisor) => {
			layer.forEach((task) => {
				const startDate = new Date(task.startDate);
				const endDate = new Date(task.endDate);
				const startDateDiff = startDate.getTime() - this.viewDate.getTime();
				const endDateDiff = endDate.getTime() - this.viewDate.getTime();
				const x = startDateDiff / divisor;
				const width = endDateDiff / divisor - x;
				rectangles.push({
					x: x,
					width: width,
					y,
					fill: `hsl(${task.userId * 30}, 50%, ${task.userId % 2 == 0 ? "40%": "70%"})`,
					textFill: task.userId % 2 == 0 ? "white" : "black",
					textBorder: task.userId % 2 == 0 ? "black" : "white",
					text: this.users[task.userId],
				});
			});
		};
		const labels = [
			{x: 0.2, y:1, text: "Layers", textColor: "black"},
			...this.layers.map((layer, index) => {
				return {x: 0.2, y: index + 2, text: "Layer " + layer.number, textColor: "black"};
			}),
			{x: 0.2, y: this.layers.length + 2, text: "", textColor: "black"},
			{x: 0.2, y: this.layers.length + 3, text: "Override Layer", textColor: "black"},
			{x: 0.2, y: this.layers.length + 4, text: "", textColor: "black"},
			{x: 0.2, y: this.layers.length + 5, text: "Final Schedule", textColor: "black"},
		]
		console.log(labels);
		if (this.viewFrame === "1 Month") {
			// Get the total days of the current month to set the vertical grids
			const lastDayOfMonth = new Date(this.viewDate.getFullYear(), this.viewDate.getMonth() + 1, 0);
			let verticalGrids = lastDayOfMonth.getDate() + 1;
			// Given a current date, find which week of that year it is in
			const weekNumber = (date) => {
				const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
				const pastDaysOfYear = (date - firstDayOfYear) / 86400000; // (milliseconds in a day)
				return Math.floor((pastDaysOfYear + firstDayOfYear.getDay() - 1) / 7);
			};
			for (let i = 1; i <= verticalGrids; i++) {
				grid.push(i);
				if (i != verticalGrids) {
					majorGrid.push(weekNumber(new Date(this.viewDate.getFullYear(), this.viewDate.getMonth(), i)));
				}
			}

			majorGrid = majorGrid.reduce((acc, curr) => {
				if (curr in acc) {
					acc[curr]++;
				} else {
					acc[curr] = 1;
				}
				return acc;
			}, {});

			let sum = 0;
			majorGrid = Object.keys(majorGrid).reduce((acc, curr, index) => {
				if (index == 0) {
					acc.push({ name: "", x: 0 });
					sum = 0;
				}
				sum = sum + majorGrid[curr] / (verticalGrids - 1);
				const x = sum * 0.995 + 0.001;
				const textX = x - majorGrid[curr] / (verticalGrids - 1) / 2;
				acc.push({ name: (majorGrid[curr] === 1 ? "W" : "Week ") + curr, x, textX });
				return acc;
			}, []);

			this.transformedLayers.forEach((layer, index) => {
				createRectangles(layer.layers, index + 1, 2592000000);
			});
			createRectangles(this.overrideLayer, this.transformedLayers.length + 2, 2592000000);
			createRectangles(this.finalSchedule, this.transformedLayers.length + 4, 2592000000);

			dateTitle = new Date(this.viewDate).toLocaleString("en-us", { month: "long", year: "numeric" });
		} else if (this.viewFrame === "1 Week") {
			// Get the total days of the current week to set the vertical grids
			const hoursInWeek = 7 * 4 + 1;
			// PUsh every 6 hours in the grid for a week
			for (let i = 0; i < hoursInWeek; i++) {
				if (i % 4 == 0) {
					grid.push("00:00");
				} else if (i % 4 == 1) {
					grid.push("06:00");
				} else if (i % 4 == 2) {
					grid.push("12:00");
				} else {
					grid.push("18:00");
				}
			}

			// PUsh for all the days in the week
			for (let i = 0; i < 8; i++) {
				const nextDay = new Date(this.viewDate);
				nextDay.setDate(nextDay.getDate() + i);
				const nextWeekDay = nextDay.toLocaleString("en-us", {
					weekday: "long",
				});
				const nextDayDate = nextDay.getDate();
				const nextMonth = nextDay.toLocaleString("en-us", {
					month: "long",
				});
				majorGrid.push({ name: nextWeekDay + ", " + nextDayDate + ", " + nextMonth, x: (i / 6.95 * 0.989) + 0.00015 , textX: (i / 6.95) + 0.068});
			}

			this.transformedLayers.forEach((layer, index) => {
				createRectangles(layer.layers, index + 1, 604800000);
			});

			createRectangles(this.overrideLayer, this.layers.length + 2, 604800000);
			createRectangles(this.finalSchedule, this.layers.length + 4, 604800000);

			// Date title format example: 1st Oct 2022 - 14th Oct 2022, given nextDay and 7 days
			const nextDay = new Date(this.viewDate);
			const nextWeekDay = nextDay.toLocaleString("en-us", {
				weekday: "long",
			});
			const nextDayDate = nextDay.getDate();
			const nextMonth = nextDay.toLocaleString("en-us", {
				month: "short",
			});

			const nextDayAfter = new Date(this.viewDate);
			nextDayAfter.setDate(nextDayAfter.getDate() + 6);
			const nextWeekDayAfter = nextDayAfter.toLocaleString("en-us", {
				weekday: "long",
			});
			const nextDayDateAfter = nextDayAfter.getDate();
			const nextMonthAfter = nextDayAfter.toLocaleString("en-us", {
				month: "short",
			});

			dateTitle = nextDayDate + " " + nextMonth + " " + nextDay.getFullYear() + " - " + nextDayDateAfter + " " + nextMonthAfter + " " + nextDayAfter.getFullYear();

		} else if (this.viewFrame === "2 Weeks") {
			// Get the total days of the current week to set the vertical grids
			const hoursInTwoWeeks = 7 * 2 * 4 + 1;
			// PUsh every 6 hours in the grid for a week
			for (let i = 0; i < hoursInTwoWeeks; i++) {
				if (i % 4 == 0) {
					grid.push("00");
				} else if (i % 4 == 1) {
					grid.push("06");
				} else if (i % 4 == 2) {
					grid.push("12");
				} else {
					grid.push("18");
				}
			}

			// PUsh for all the days in the week
			for (let i = 0; i < 15; i++) {
				const nextDay = new Date(this.viewDate);
				nextDay.setDate(nextDay.getDate() + i);
				const nextWeekDay = nextDay.toLocaleString("en-us", {
					weekday: "short",
				});
				const nextDayDate = nextDay.getDate();
				const nextMonth = nextDay.toLocaleString("en-us", {
					month: "short",
				});
				if (i != 15) {
					majorGrid.push({name:nextWeekDay + ", " + nextDayDate + ", " + nextMonth, x: i / 13.5 * 0.962, textX: i / 13.5 * 0.96 + 0.037});
				}
			}

			this.transformedLayers.forEach((layer, index) => {
				createRectangles(layer.layers, index + 1, 1209600000);
			});
			createRectangles(this.overrideLayer, this.layers.length + 2, 1209600000);
			createRectangles(this.finalSchedule, this.layers.length + 4, 1209600000);

			const nextDay = new Date(this.viewDate);
			const nextWeekDay = nextDay.toLocaleString("en-us", {
				weekday: "long",
			});
			const nextDayDate = nextDay.getDate();
			const nextMonth = nextDay.toLocaleString("en-us", {
				month: "short",
			});

			const nextDayAfter = new Date(this.viewDate);
			nextDayAfter.setDate(nextDayAfter.getDate() + 13);
			const nextDayDateAfter = nextDayAfter.getDate();
			const nextMonthAfter = nextDayAfter.toLocaleString("en-us", {
				month: "short",
			});

			dateTitle = nextDayDate + " " + nextMonth + " " + nextDay.getFullYear() + " - " + nextDayDateAfter + " " + nextMonthAfter + " " + nextDayAfter.getFullYear();
		} else if (this.viewFrame === "1 Day") {
			// Push in grid 24 hours starting from 00:00
			for (let i = 0; i < 25; i++) {
				grid.push(i.toString().padStart(2, "0") + ":00");
			}

			// In major grid just push the current date's

			const nextDay = new Date(this.viewDate);
			const nextWeekDay = nextDay.toLocaleString("en-us", {
				weekday: "long",
			});
			const nextDayDate = nextDay.getDate();
			const nextMonth = nextDay.toLocaleString("en-us", {
				month: "long",
			});

			majorGrid.push({name:nextWeekDay + ", " + nextDayDate + ", " + nextMonth, x:0, textX:0.5});
			majorGrid.push({name:"", x:1-0.0032, textX:0.018});

			this.transformedLayers.forEach((layer, index) => {
				createRectangles(layer.layers, index + 1, 86400000);
			});

			createRectangles(this.overrideLayer, this.layers.length + 2, 86400000);
			createRectangles(this.finalSchedule, this.layers.length + 4, 86400000);

			// Format is 1st Oct 2022
			dateTitle = new Date(this.viewDate).toLocaleString("en-us", { day: "numeric", month: "short", year: "numeric" });
		} else if (this.viewFrame === "2 Days") {
			// Push in grid 24 hours starting from 00:00
			for (let i = 0; i < 49; i++) {
				grid.push((i % 24).toString().padStart(2, "0"));
			}

			// In major grid just push the current date's and day after

			const nextDay = new Date(this.viewDate);
			const nextWeekDay = nextDay.toLocaleString("en-us", {
				weekday: "long",
			});
			const nextDayDate = nextDay.getDate();
			const nextMonth = nextDay.toLocaleString("en-us", {
				month: "long",
			});

			majorGrid.push({name:nextWeekDay + ", " + nextDayDate + ", " + nextMonth, x:0, textX:0.25});

			const nextDayAfter = new Date(this.viewDate);
			nextDayAfter.setDate(nextDayAfter.getDate() + 1);
			const nextWeekDayAfter = nextDayAfter.toLocaleString("en-us", {
				weekday: "long",
			});
			const nextDayDateAfter = nextDayAfter.getDate();
			const nextMonthAfter = nextDayAfter.toLocaleString("en-us", {
				month: "long",
			});

			majorGrid.push({name:nextWeekDayAfter + ", " + nextDayDateAfter + ", " + nextMonthAfter, x:0.499, textX:0.75});
			majorGrid.push({name:"", x:1-0.0038, textX:1});

			this.transformedLayers.forEach((layer, index) => {
				createRectangles(layer.layers, index + 1, 172800000);
			});

			createRectangles(this.overrideLayer, this.layers.length + 2, 172800000);
			createRectangles(this.finalSchedule, this.layers.length + 4, 172800000);

			// Format is 1st Oct 2022 - 2nd Oct 2022
			dateTitle = new Date(this.viewDate).toLocaleString("en-us", { day: "numeric", month: "short", year: "numeric" }) + " - " + nextDayAfter.toLocaleString("en-us", { day: "numeric", month: "short", year: "numeric" });
		}
		return {
			grid: grid.map((curr, index) => {
				return {
					index: 0,
					value: curr > 32 || index != grid.length - 1 ? curr : "",
				};
			}),
			columns: grid,
			majorGrid,
			rectangles,
			labels,
			rowCount,
			dateTitle,
			viewFrame: this.viewFrame,
		};
	}

	#sortLayers() {
		this.layers = this.layers.sort((a, b) => a.number - b.number);
		this.layers.forEach((layer) => {
			layer.layers = layer.layers.sort((a, b) => {
				const startDateA = new Date(a.startDate);
				const startDateB = new Date(b.startDate);
				// If startDateA is greater than startDateB, swap them
				if (startDateA > startDateB) {
					// If "today" is not set or if a task is before today, update today
					if (!this.today || startDateA < new Date(this.today) || startDateB < new Date(this.today)) {
						this.today = startDateA < startDateB ? startDateA : startDateB;
					}
					return 1;
				} else {
					return -1;
				}
			});
		});
		this.resetViewDate();
	}

	#sortFinalLayer() {
		this.finalSchedule = this.finalSchedule.sort((a, b) => {
			const startDateA = new Date(a.startDate);
			const startDateB = new Date(b.startDate);

			if (startDateA > startDateB) {
				return 1;
			} else {
				return -1;
			}
		});
	}

	#sortOverrideLayer() {
		this.overrideLayer = this.overrideLayer.sort((a, b) => {
			const startDateA = new Date(a.startDate);
			const startDateB = new Date(b.startDate);

			if (startDateA > startDateB) {
				return 1;
			} else {
				return -1;
			}
		});
	}

	#resetLayers() {
		this.transformedLayers = JSON.parse(JSON.stringify(this.layers));
		this.finalSchedule = JSON.parse(JSON.stringify(this.data.finalSchedule));
		this.overrideLayer = JSON.parse(JSON.stringify(this.data.overrideLayer));
	}

	// Call the return value to get the new chart data.

	#updateDate(direction) {
		const incrementValues = {
			"1 Day": 1,
			"2 Days": 2,
			"1 Week": 7,
			"2 Weeks": 14,
			"1 Month": "month",
		};

		const increment = incrementValues[this.viewFrame];

		if (increment === "month") {
			this.viewDate = new Date(new Date(this.viewDate).setMonth(new Date(this.viewDate).getMonth() + (direction === "next" ? 1 : -1)));
		} else {
			this.viewDate = new Date(new Date(this.viewDate).setDate(new Date(this.viewDate).getDate() + (direction === "next" ? increment : -increment)));
		}

		this.filterTasksByTimeFrame(this.viewFrame);
	}

	resetViewDate() {
		this.viewDate = new Date(new Date(new Date(new Date(this.today).setHours(0)).setMinutes(0)).setSeconds(0));
		return this.calChartData;
	}

	// For moving to the next or previous date:
	nextDate() {
		this.#updateDate("next");
	}

	previousDate() {
		this.#updateDate("previous");
	}

	filterTasksByTimeFrame(timeFrame) {
		if (this.viewFrame != timeFrame) {
			this.resetViewDate();
			this.viewFrame = timeFrame;
		}
		this.#resetLayers();

		const todayDate = new Date(this.viewDate);
		let startDate, endDate;

		// Calculate the date range based on the time frame
		switch (timeFrame) {
			case "1 Day":
				endDate = new Date(todayDate.setDate(todayDate.getDate() + 1));
				startDate = new Date(todayDate.setDate(todayDate.getDate() - 1));
				break;
			case "2 Days":
				endDate = new Date(todayDate.setDate(todayDate.getDate() + 2)); // Next day
				startDate = new Date(todayDate.setDate(todayDate.getDate() - 2)); // Previous day
				break;
			case "1 Week":
				endDate = new Date(todayDate.setDate(todayDate.getDate() + 7)); // One week later
				startDate = new Date(todayDate.setDate(todayDate.getDate() - 7)); // One week earlier
				break;
			case "2 Weeks":
				endDate = new Date(todayDate.setDate(todayDate.getDate() + 14)); // Two weeks later
				startDate = new Date(todayDate.setDate(todayDate.getDate() - 14)); // Two weeks earlier
				break;
			case "1 Month":
				endDate = new Date(new Date(todayDate.setMonth(todayDate.getMonth() + 1)).setDate(todayDate.getDate())); // One month later
				startDate = new Date(todayDate.setMonth(todayDate.getMonth() - 1)); // One month earlier
				break;
			default:
				return; // Invalid time frame
		}

		endDate = new Date(endDate.setSeconds(-1));
		startDate = new Date(startDate.setSeconds(-1));

		// Filter transformed layers based on the calculated date range
		this.transformedLayers = this.transformedLayers.filter((layer) => {
			layer.layers = layer.layers.filter((task) => {
				const taskDate = new Date(task.startDate);
				return taskDate >= startDate && taskDate <= endDate;
			});

			layer.layers = layer.layers.reduce((acc, curr, index) => {
				if (index == 0) {
					acc.push(curr);

					return acc;
				}

				if (curr.startDate == acc[acc.length-1].endDate && curr.userId == acc[acc.length-1].userId) {
					console.log("Matched schedule continuity")
					acc[acc.length-1].endDate = curr.endDate;
				} else {
					acc.push(curr)
				}

				return acc;
			}, [])
			return layer.layers.length > 0; // Only keep layers with tasks
		});
		

		// Filter final schedule based on the calculated date range
		this.finalSchedule = this.finalSchedule.filter((task) => {
			const taskDate = new Date(task.startDate);
			return taskDate >= startDate && taskDate <= endDate;
		});

		this.finalSchedule = this.finalSchedule.reduce((acc, curr, index) => {
			if (index == 0) {
				acc.push(curr);

				return acc;
			}

			if (curr.startDate == acc[acc.length-1].endDate && curr.userId == acc[acc.length-1].userId) {
				console.log("Matched schedule continuity")
				acc[acc.length-1].endDate = curr.endDate;
			} else {
				acc.push(curr)
			}

			return acc;
		}, [])

		// Filter override layer based on the calculated date range
		this.overrideLayer = this.overrideLayer.filter((task) => {
			const taskDate = new Date(task.startDate);
			return taskDate >= startDate && taskDate <= endDate;
		});

		this.overrideLayer = this.overrideLayer.reduce((acc, curr, index) => {
			if (index == 0) {
				acc.push(curr);

				return acc;
			}

			if (curr.startDate == acc[acc.length-1].endDate && curr.userId == acc[acc.length-1].userId) {
				console.log("Matched schedule continuity")
				acc[acc.length-1].endDate = curr.endDate;
			} else {
				acc.push(curr)
			}

			return acc;
		}, [])
	}
}
