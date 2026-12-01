import * as React from "react";
import { ECPBox } from "../layout";
import { PieChart } from "@mui/x-charts/PieChart";
import ECPTypography from "../typography";
import "./ECPPieChart.scss";

type DataItems = {
  label: string;
  value: number;
  color: string;
};

export type ChartProps = {
  title?: string;
  subTitle?: string;
  total?: number;
  data: DataItems[];
};

const ECPPieChart: React.FC<ChartProps> = ({
  title = "Volume Dashboard",
  subTitle,
  total,
  data,
}) => {
  return (
    <ECPBox className="ecp-chart-card">
      <ECPBox className="left-section-text">
        <ECPTypography className="title">{title}</ECPTypography>

        <ECPTypography className="total-volume-container-text">
          <ECPTypography variant="h3" fontWeight="700">
            {total}
          </ECPTypography>
          <ECPTypography variant="body2" color="text.secondary">
            {subTitle}
          </ECPTypography>
        </ECPTypography>
      </ECPBox>
      <ECPBox className="pie-chart">
        <PieChart
          height={300}
          width={300}
          series={[
            {
              data: data.map((d, index) => ({
                id: index,
                value: d.value,
                label: d.label,
                color: d.color,
              })),
              innerRadius: 80,
              startAngle: -90,
              endAngle: 90,
              valueFormatter: (item) => `(${item.value} %)`,
            },
          ]}
          skipAnimation={false}
          hideLegend={true}
          slotProps={{
            tooltip: {
              popperOptions: {
                placement: "right",
                modifiers: [
                  {
                    name: "offset",
                    options: {
                      offset: [12, 0],
                    },                    
                  },
                  {
                    name: "flip",
                    enabled: false,
                  },
                ],
              },
              sx: {
                "& .MuiChartsTooltip-paper": {
                  position: "relative",
                  backgroundColor: "#616161E5",
                  "& .MuiTypography-root": {
                    color: "#FFFFFF",
                    fontSize: "0.625rem",
                    whiteSpace: "nowrap",
                    "&::after": {
                      content: '""',
                      position: "absolute",
                      left: -6,
                      top: "50%",
                      transform: "translateY(-50%)",                     
                      borderTop: "6px solid transparent",
                      borderBottom: "6px solid transparent",
                      borderRight: "6px solid #616161E5",
                    },

                    "& .MuiChartsTooltip-markContainer": {
                      display: "none",
                    },
                  },
                },
              },
            },
          }}
        />

        {/* {/ CUSTOM LEGEND (RIGHT SIDE) /} */}
        <ECPBox className="right-side-legnd">
          {data.map((item, index) => (
            <ECPBox key={index} className="legnd-items">
              <ECPBox className="legnd-item-value">
                <ECPBox
                  sx={{
                    width: 8,
                    height: 32,
                    backgroundColor: item.color,
                  }}
                />
                <ECPTypography fontSize={14}>
                  {String(item.value).padStart(2, "0")} {item.label}
                </ECPTypography>
              </ECPBox>
            </ECPBox>
          ))}
        </ECPBox>
      </ECPBox>
    </ECPBox>
  );
};

export default ECPPieChart;
