import { useState } from "react";
import "./ecp-breadcrumb.scss";
import { colors, IconButton, Menu, MenuItem } from "@mui/material";
import { MoreHoriz } from "@mui/icons-material";
import ECPTooltip from "../tooltip/ecp-tooltip";

interface ECPBreadcrumbProps {
  pathname: string;
  extraLabel?: string;
  onNavigate?: (path: string, index?: number) => void;
  className?: string;
  onNavigateWithValidation?: (path: string) => Promise<boolean> | boolean;
}

const formatcrumb = (segment: string) => {
  return segment
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (char: string) => char.toUpperCase());
};

const ECPBreadcrumb: React.FC<ECPBreadcrumbProps> = ({
  pathname,
  extraLabel,
  onNavigate,
}) => {
  const segments = pathname.split("/").filter(Boolean);
  let lenghtTotal = 0;
  const allcrumbs = segments;
  // extraLabel ? [...segments, extraLabel] :
  const [anchorEL, setAnchorEl] = useState<null | HTMLElement>(null);
  const currentItem = extraLabel
    ? extraLabel
    : segments[segments.length - 1] || "";

  const isRoutepath = (segment: string) => {
    if (segment === "alpha-file-storage") return true;
    else if (segment === "alpha-object-store") return true;
    else if (segment === "alpha-block-storage") return true;
    else if (segment === "network-mf") return true;
    else return false;
  };

  const handleClick = (path: string, index?: number) => {
    if (onNavigate) {
      onNavigate(path, index);
    }
  };
  const handleBreadcrumb = (e: React.MouseEvent<HTMLElement>) =>
    setAnchorEl(e.currentTarget);
  const handleBreadcrumbClose = () => setAnchorEl(null);

  const crumblist =
    allcrumbs.length > 5
      ? [...allcrumbs.slice(0, 2), "...", ...allcrumbs.slice(-2)]
      : allcrumbs;


    // Storage segment logic
  const storageSegments = [
      "alpha-file-storage",
      "alpha-object-store",
      "alpha-block-storage"
    ];
  const isStorage = allcrumbs.some(seg => storageSegments.includes(seg));
  const showRaw = (isStorage && allcrumbs.length > 3) || (!isStorage && allcrumbs.length > 2);

  return (
    <div className="ECP-Breadcrumb">
      <ol className="Breadcrumb-list">
        {crumblist?.map((segment, index) => {
          const isEllipse = segment === "...";
          const pathTo =
            "/" +
            allcrumbs
              .slice(0, index + 1)
              .filter((s) => s !== "...")
              .join("/");
          const isLast = index === crumblist.length - 1;
          const isFirst = index === 0; //remove when original dashboards ready

          return (
            <li key={pathTo + index} className="Breadcrumb-item">
              {isEllipse ? (
                <>
                  <IconButton onClick={handleBreadcrumb}>
                    <MoreHoriz />
                  </IconButton>
                  <Menu
                    anchorEl={anchorEL}
                    open={Boolean(anchorEL)}
                    onClose={handleBreadcrumbClose}
                  >
                    {allcrumbs.slice(2, -2).map((mid, midid) => {
                      const midPath =
                        "/" + allcrumbs.slice(0, 2 + midid + 1).join("/");
                      lenghtTotal = lenghtTotal + 1;
                      return (
                        <MenuItem
                          className="Braedcrumb-menu-items"
                          key={mid}
                          onClick={() => {
                            handleClick(midPath, midid + index);
                            handleBreadcrumbClose();
                          }}
                        >
                          {(() => {
                            const formatted = formatcrumb(mid);
                            return formatted.length > 25
                              ? formatted.substring(0, 25) + "..."
                              : formatted;
                          })()}
                        </MenuItem>
                      );
                    })}
                  </Menu>
                  <span className="Breadcrumb-separator">/</span>
                </>
              ) : !isLast && !isFirst && !isRoutepath(segment) ? (
                <>
                  <span
                    className=" Breadcrumb-link"
                    onClick={() =>
                      handleClick(
                        pathTo,
                        index + (lenghtTotal ? lenghtTotal - 1 : 0)
                      )
                    }
                  >
                    {(() => {
                      const formatted = formatcrumb(segment);
                      return formatted.length > 25
                        ? formatted.substring(0, 25) + "..."
                        : formatted;
                    })()}
                  </span>
                  <span className="Breadcrumb-separator"> / </span>
                </>
              ) : (
                <>
                  <span
                    className="Breadcrumb-current"
                    title={isLast && showRaw ? segment : formatcrumb(segment)}
                  >
                    {isLast && showRaw ? segment : formatcrumb(segment)}
                  </span>
                  {/* remove below when dashboardpage ready */}
                  {!isLast && <span className="Breadcrumb-separator"> / </span>}
                </>
              )}
            </li>
          );
        })}
      </ol>
      {
        <div className="Breacrumb-extra">
          <ECPTooltip title={showRaw ? currentItem : formatcrumb(currentItem)}arrow={true}>
            <span style={{ fontSize: "2rem" }}>
              {(() => {
                const formatted = showRaw ? currentItem : formatcrumb(currentItem)
                return formatted.length > 40
                  ? formatted.substring(0, 40) + "..."
                  : formatted;
              })()}
            </span>
          </ECPTooltip>
        </div>
      }
    </div>
  );
};

export default ECPBreadcrumb;