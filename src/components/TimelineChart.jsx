/** @jsxImportSource @emotion/react */
import React, { useState, useEffect, useRef } from "react";
import { ResponsiveContainer, ComposedChart, Line, XAxis, YAxis, CartesianGrid, Rectangle, Customized, Text, Label, LabelList } from "recharts";
import { css } from "@emotion/react";
import { Box } from "@mui/material";

// ############################################################################################################

const DynamicRectangle = ({ rectangleWidth, yOffset, textColor, xOffset, text, textBorder, rectFill, textSize }) => {
	const rectangleHeight = 20;

	const x = xOffset; // Adjust spacing
	const y = yOffset - rectangleHeight / 2; // Center vertically

	return (
		<g key={"Nothing"}>
			<Rectangle width={rectangleWidth} height={rectangleHeight} x={x} y={y} fill={rectFill} />
			<Text
				x={x + rectangleWidth / 2} // Center horizontally
				y={y + rectangleHeight / 2} // Center vertically
				textAnchor="middle"
				dominantBaseline="middle"
				fontSize={textSize}
				style={{ fill: textColor, stroke: textBorder, strokeWidth: "0.03em", fontWeight: "900", fontFamily: "Roboto" }}>
				{text}
			</Text>
		</g>
	);
};

const DyanmicText = ({ text, textColor, fontSize = 15, fontWeight = "100", x, y, textAnchor = "middle", dominantBaseline = "middle" }) => {
	return (
		<Text
			x={x}
			y={y}
			textAnchor={textAnchor}
			dominantBaseline={dominantBaseline}
			fontSize={fontSize}
			style={{ fontFamily: "Roboto", fontWeight }}
			fill={textColor}>
			{text}
		</Text>
	);
};

// ############################################################################################################

export default function TimelineChart({ data }) {
	const [chartWidth, setChartWidth] = useState(0); // Default width
	const [chartHeight, setChartHeight] = useState(0);
	const chartRef = useRef(null);

	useEffect(() => {
		const updateWidth = () => {
			if (chartRef.current) {
				setChartHeight(chartRef.current.offsetHeight);
				setChartWidth(chartRef.current.offsetWidth); // Adjust divisor for spacing
			}
		};

		window.addEventListener("resize", updateWidth);
		updateWidth(); // Initial calculation

		return () => window.removeEventListener("resize", updateWidth);
	}, [chartRef]);

	useEffect(() => {
		if (chartRef.current) {
			setChartHeight(chartRef.current.offsetHeight);
			setChartWidth(chartRef.current.offsetWidth); // Adjust divisor for spacing
		}
	}, [data]);

	const gridBoxAspect =
		window.outerWidth < 321
			? 27
			: window.outerWidth < 376
			? 26
			: window.outerWidth < 426
			? 24
			: window.outerWidth < 769
			? 20
			: window.outerWidth < 1025
			? 24
			: window.outerWidth < 1441
			? 20
			: window.outerWidth < 1920
			? 18
			: 18;
	const widthMultiplier =
		window.outerWidth < 321
			? 3
			: window.outerWidth < 376
			? 2.5
			: window.outerWidth < 426
			? 2.4
			: window.outerWidth < 769
			? 1.4
			: window.outerWidth < 1025
			? 1.5
			: window.outerWidth < 1441
			? 1.1
			: window.outerWidth < 1920
			? 0.9
			: 0.8;
	const gridFontSize =
		window.outerWidth < 321
			? gridBoxAspect / 2.5
			: window.outerWidth < 376
			? gridBoxAspect / 2.5
			: window.outerWidth < 426
			? gridBoxAspect / 2.5
			: window.outerWidth < 769
			? gridBoxAspect / 2.2
			: window.outerWidth < 1025
			? gridBoxAspect / 1.9
			: window.outerWidth < 1441
			? gridBoxAspect / 1.5
			: window.outerWidth < 1920
			? gridBoxAspect / 1.1
			: gridBoxAspect / 1;
	const gridBoxWidth = Math.max(window.outerWidth, window.outerHeight) * widthMultiplier;
	console.log(window.outerWidth, gridBoxWidth, gridBoxAspect);
	return (
		<>
			<Box sx={{ fontFamily: "Roboto", width: "100%", textAlign: "center", fontSize:gridBoxAspect, margin:{xs:2, sm:2, md:2} }}>{data.dateTitle}</Box>
			<div
				css={css`
					overflow-x: scroll;
					overflow-y: hidden;
					padding-left: 1%;
					display: flex;
					height: 100%;
					padding: 1%;
					flex-direction: column;
					justify-content: start;
					align-items: start;
					border: 1px solid rgba(200, 200, 200, 1);

					-ms-overflow-style: none; /* IE and Edge */
					scrollbar-width: none; /* Firefox */
					&::-webkit-scrollbar {
						display: none;
					}
				`}>
				<div
					css={css`
						display: flex;
						align-items: end;
						flex-direction: column;
					`}>
					<div
						css={css`
							width: ${gridBoxWidth}px;
							aspect-ratio: ${gridBoxAspect};
						`}>
						<ResponsiveContainer>
							<ComposedChart data={data.majorGrid} margin={{ bottom: 0, top: 0, right: 0, left: 0 }}>
								<CartesianGrid
									stroke="rgba(200,200,200,1)"
									vertical={true}
									verticalPoints={data.majorGrid.map((item) => item.x * chartWidth - item.x * 0.1)}
									strokeDasharray="0 0"
									verticalFill={["rgba(250,250,250,0.3)"]}
								/>
								{/* <XAxis hide></XAxis> */}
								<YAxis tickCount={0} width={0} tickLine={false} tickSize={0} tickFormatter={() => ""} />
								{data.majorGrid.map((item, index) => (
									<Customized
										component={
											<DyanmicText text={item.name} fontSize={gridFontSize} textColor={"black"} x={item.textX * chartWidth} y={0.1 * chartHeight} />
										}
									/>
								))}
							</ComposedChart>
						</ResponsiveContainer>
					</div>
					<div
						css={css`
							width: ${gridBoxWidth}px;
							aspect-ratio: ${gridBoxAspect};
						`}>
						<ResponsiveContainer>
							<ComposedChart data={data.grid} margin={{ bottom: 0, top: 0, right: 5, left: 0 }}>
								<CartesianGrid stroke="rgba(200,200,200,1)" vertical={true} strokeDasharray="0 0" verticalFill={["rgba(250,250,250,0.3)"]} />
								{/* <XAxis hide></XAxis> */}
								<YAxis tickCount={0} width={0} tickLine={false} tickSize={0} tickFormatter={() => ""} />
								<Line type="monotone" dataKey="index" stroke="rgba(0,0,0,0)" dot={false} isAnimationActive={false}>
									<LabelList
										dataKey="value"
										fontSize={gridFontSize}
										fontStyle={{ color: "black", fontFamily: "Roboto" }}
										isAnimationActive={false}
										position={"inside"}></LabelList>
								</Line>
							</ComposedChart>
						</ResponsiveContainer>
					</div>
					<div
						css={css`
							display: flex;
						`}>
						<div
							css={css`
								width: ${gridBoxWidth * 0.1}px;
								height: ${chartHeight}px;
								margin-right: 0;
							`}>
							<ResponsiveContainer>
								<ComposedChart data={data.grid} margin={{ bottom: 0, top: 0, right: 0, left: 0 }} style={{ border: "1px solid rgba(200,200,200,1)" }}>
									<CartesianGrid stroke="rgba(200,200,200,1)" vertical={false} />
									{/* <XAxis hide></XAxis> */}
									<YAxis
										tickCount={data.rowCount + 1}
										width={0}
										tickLine={false}
										tickSize={0}
										tickFormatter={() => ""}
										includeHidden={true}
										padding={0}
									/>
									<Line type="monotone" dataKey="index" stroke="rgba(0,0,0,0)" dot={false} />
									{data.labels.map((rect, index) => (
										<Customized
											component={
												<DyanmicText
													text={rect.text}
													textColor={"black"}
													textAnchor="start"
													dominantBaseline="middle"
													fontWeight="900"
													fontSize={gridFontSize}
													x={chartWidth * rect.x * 0.1}
													y={(chartHeight * rect.y) / 7 - chartHeight / 14}
												/>
											}
										/>
									))}
								</ComposedChart>
							</ResponsiveContainer>
						</div>
						<div
							ref={chartRef}
							css={css`
								width: ${gridBoxWidth}px;
								aspect-ratio: ${gridBoxAspect / 5};
							`}>
							<ResponsiveContainer>
								<ComposedChart data={data.grid} margin={{ bottom: 0, top: 0, right: 5, left: 0 }}>
									<CartesianGrid
										stroke="rgba(200,200,200,0.5)"
										vertical={true}
										strokeDasharray="0 0"
										verticalFill={["rgba(250,250,250,0.5)", "rgba(200,200,200,0.5)"]}
									/>
									{/* <XAxis dataKey="name" scale="band" /> */}
									<YAxis tickCount={data.rowCount + 1} width={0} tickLine={false} tickSize={0} tickFormatter={() => ""} includeHidden={true} />
									<Line type="monotone" dataKey="index" stroke="rgba(0,0,0,0)" dot={false} />
									{data.rectangles.map((rect, index) => (
										<Customized
											component={
												<DynamicRectangle
													textSize={gridFontSize * 0.93}
													rectangleWidth={
														chartWidth * rect.width +
														(data.viewFrame == "1 Month"
															? -0.003
															: data.viewFrame == "2 Weeks"
															? 0
															: data.viewFrame == "1 Week"
															? 0
															: data.viewFrame == "2 Days"
															? -0.001
															: -0.002) *
															chartWidth
													}
													xOffset={
														(rect.x +
															(data.viewFrame == "1 Month"
																?  -rect.x * 0.035
																: data.viewFrame == "2 Weeks"
																? 0.0005 - rect.x * 0.004
																: data.viewFrame == "1 Week"
																? 0.0007 - rect.x * 0.006
																: data.viewFrame == "2 Days"
																? 0.0015 - rect.x * 0.006
																: 0.0015 - rect.x * 0.006)) *
														chartWidth
													}
													yOffset={(chartHeight * rect.y) / 7 + chartHeight / 14}
													text={rect.text}
													textColor={rect.textFill}
													textBorder={rect.textBorder}
													rectFill={rect.fill}
												/>
											}
										/>
									))}
								</ComposedChart>
							</ResponsiveContainer>
						</div>
					</div>
				</div>
			</div>
		</>
	);
}
