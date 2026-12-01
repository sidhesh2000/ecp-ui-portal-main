import * as React from "react";
import { Box, Typography } from "@mui/material";
import { BarChart } from "@mui/x-charts/BarChart";
import "./ECPBarChart.scss";

export type QuotaBarGraphProps = {
  /** Title on the left */
  leftTitle?: string;
  /** Right-side label */
  labelRight?: string;
  /** Colors for used/remaining segments */
  /** Used amount */
  value1: number;
  /** Total capacity */
  value2: number;
  colors?: {
    used?: string; // default: sky blue
    remaining?: string; // default: pale green
  };
  /** Chart height inside the card */
  height?: number;
  // barchart margin props
  graphMargin?: {
    top: number | undefined;
    right: number | undefined;
    left: number | undefined;
    bottom: number | undefined;
  };
};

const ECPBarChart: React.FC<QuotaBarGraphProps> = ({
  leftTitle,
  labelRight,
  value1,
  value2,
  colors,
  height = 100,
  graphMargin = { top: 0, right: 0, left: 0, bottom: 0 },
  ...muiProps
}) => {
  const palette = {
    used: colors?.used ?? "#A2DFF2",
    remaining: colors?.remaining ?? "#E9F6E1",
  };
  return (
    <Box className="ecp-bar-graph-container" {...muiProps}>
      <Box className="ecp-bar-graph-title-wrap">
        <Typography variant="body2" className="ecp-bar-left-title">
          {leftTitle ?? ""}
        </Typography>

        <Typography variant="body2" className="ecp-bar-right-title">
          {labelRight ?? ""}
        </Typography>
      </Box>
      <Box className="ecp-graph-wrapper" sx={{ pointerEvents: 'none' }}>
        <BarChart
          layout="horizontal" // Sets the chart to horizontal layout
          height={height}
          series={[
            {
              data: [value1],
              stack: "total", // Group series with the same stack ID
              color: palette.used, // Custom color for the first segment
              barLabelPlacement: "center",
            },
            {
              data: [value2],
              stack: "total", // Group series with the same stack ID
              color: palette.remaining, // Custom color for the second segment
              barLabelPlacement: "center",
            },
          ]}
          // Configuration for the y-axis (categories)
          yAxis={[
            {
              scaleType: "band",
              data: [""],
              tickLabelStyle: { display: "none" },
              disableLine: true,
              disableTicks: true,
            },
          ]}
          // Configuration for the x-axis (values)
          xAxis={[
            {
              min: 0,
              max: value2,
              tickLabelStyle: { display: "none" },
              disableLine: true,
              disableTicks: true,
            },
          ]}
          margin={graphMargin}
        />
      </Box>
    </Box>
  );
};

export default ECPBarChart;
