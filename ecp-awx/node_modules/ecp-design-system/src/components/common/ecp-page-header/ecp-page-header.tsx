import React, { useMemo, useState } from "react";
import ECPBox from "../../layout/ecp-box";
import ECPGrid from "../../layout/ecp-grid";
import ECPStack from "../../layout/ecp-stack";
import ECPButton from "../../buttons/ecp-button";

import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import { IconButton } from "@mui/material";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import ECPTooltip from "../../tooltip/ecp-tooltip";

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export interface ActionItem {
  id?: string;
  label: string;
  iconName?: string;
  iconPosition?: "before" | "after"; // before = icon left of label, after = icon right of label
  onClick?: (e?: any) => void;
  variant?: "outlined" | "contained" | "text";
  disabled: boolean;
  menuOptions?: Array<{
    id?: string;
    label: string;
    onClick?: (e?: any) => void;
  }>;
}

interface ECPPageHeaderProps {
  breadcrumbList: BreadcrumbItem[];
  actions?: ActionItem[];
  pageHeadingName: string;
  onNavigate?: (path: string, index: number) => void;
}

const ECPPageHeader: React.FC<ECPPageHeaderProps> = ({
  breadcrumbList,
  pageHeadingName,
  actions = [],
  onNavigate,
}) => {
  // Use provided breadcrumbList prop. Consumers (pages) should pass their store-driven breadcrumbList.
  const items: BreadcrumbItem[] =
    breadcrumbList && breadcrumbList.length ? breadcrumbList : [];

  // Helper to build cumulative path up to index i
  const buildPath = (i: number) =>
    "/" +
    items
      .slice(0, i + 2)
      .map((it) => it.path.replace(/^\//, "").replace(/\/$/, ""))
      .filter(Boolean)
      .join("/");

  // Local state for condensed-menu
  const [ellipsisAnchor, setEllipsisAnchor] = useState<null | HTMLElement>(
    null
  );
  const openEllipsisMenu = (e: React.MouseEvent<HTMLElement>) =>
    setEllipsisAnchor(e.currentTarget);
  const closeEllipsisMenu = () => setEllipsisAnchor(null);

  const handleNavigate = (path: string, index: number) => {
    if (typeof (window as any).ecpPageHeaderNavigate === "function")
      (window as any).ecpPageHeaderNavigate(path, index);
    // consumers can pass onNavigate prop — we will call it from the JSX below when present
  };

  // Menu state for actions with dropdowns
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [activeMenuOptions, setActiveMenuOptions] = useState<
    ActionItem["menuOptions"] | undefined
  >(undefined);

  const openMenu = (
    e: React.MouseEvent<HTMLElement>,
    opts?: ActionItem["menuOptions"]
  ) => {
    setAnchorEl(e.currentTarget);
    setActiveMenuOptions(opts ?? undefined);
  };
  const closeMenu = () => {
    setAnchorEl(null);
    setActiveMenuOptions(undefined);
  };

  const formatSegment = (segment: string) => {
    return segment.length > 25
      ? (<ECPTooltip title={segment} arrow placement="bottom">
        <span>{segment.substring(0, 25) + "..."}</span></ECPTooltip>)
      : segment
  };

  return (
    <ECPBox
      sx={{
        width: "100%",
        height: "108px",
        borderBottom: "1px solid",
        borderColor: "divider",
        display: "flex",
        alignItems: "flex-end",
      }}
    >
      <ECPGrid
        container
        size={12}
        columns={12}
        columnSpacing={{
          laptop: "16px",
          desktop: "16px",
          monitorL: "24px",
          monitorXL: "24px",
        }}
        sx={{ height: "85px", alignItems: "flex-end" }}
      >
        <ECPGrid size='grow'>
          <ECPBox
            sx={{
              width: "100%",
              height: "30px",
              display: "flex",
              alignItems: "flex-start",
              gap: 1,
            }}
          >
            <ECPStack
              direction="row"
              style={{
                height: "24px",
                alignItems: "flex-start",
                fontFamily: "Poppins",
                fontWeight: 400,
                fontSize: "16px",
                lineHeight: "100%",
                letterSpacing: "0.5%",
              }}
            >
              <ECPBox>{formatSegment(items[0].name)}&nbsp;/&nbsp;</ECPBox>
              {items.length <= 3 ? (
                items.slice(1, items.length - 1).map((it, i) => (
                  <ECPBox
                    key={it.name + i}
                    onClick={() => {
                      if (onNavigate) onNavigate(buildPath(i), i);
                      else if (
                        typeof (window as any).ecpPageHeaderNavigate ===
                        "function"
                      )
                        (window as any).ecpPageHeaderNavigate(buildPath(i), i);
                    }}
                  >
                    <span style={{ color: "#0B6FE2", cursor: "pointer", overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
                      {it.name}
                    </span>
                    &nbsp;/&nbsp;
                  </ECPBox>
                ))
              ) : (
                <>
                  <IconButton
                    color="inherit"
                    size="small"
                    onClick={openEllipsisMenu}
                  >
                    <MoreHorizIcon sx={{ color: "#0B6FE2" }} />
                    &nbsp;/&nbsp;
                  </IconButton>
                  <ECPBox
                    onClick={() => {
                      if (onNavigate)
                        onNavigate(
                          buildPath(items.length - 1),
                          items.length - 1
                        );
                      else if (
                        typeof (window as any).ecpPageHeaderNavigate ===
                        "function"
                      )
                        (window as any).ecpPageHeaderNavigate(
                          buildPath(items.length - 1),
                          items.length - 1
                        );
                    }}
                  >
                    <span style={{ color: "#0B6FE2" }}>
                      {formatSegment(items[items.length - 2].name)}
                    </span>
                    &nbsp;/&nbsp;
                  </ECPBox>
                </>
              )}
              <ECPBox sx={{ overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>{items[items.length - 1].name}</ECPBox>
            </ECPStack>

            <Menu
              anchorEl={ellipsisAnchor}
              open={Boolean(ellipsisAnchor)}
              onClose={closeEllipsisMenu}
            >
              {items.slice(1, items.length - 1).map((it, i) => (
                <MenuItem
                  key={it.name + i}
                  onClick={() => {
                    closeEllipsisMenu();
                    if (onNavigate) onNavigate(buildPath(i + 1), i + 1);
                    else if (
                      typeof (window as any).ecpPageHeaderNavigate ===
                      "function"
                    )
                      (window as any).ecpPageHeaderNavigate(
                        buildPath(i + 1),
                        i + 1
                      );
                  }}
                >
                  {formatSegment(it.name)}
                </MenuItem>
              ))}
            </Menu>
          </ECPBox>
          <ECPBox
            sx={{
              width: "100%",
              height: "51px",
              fontFamily: "Poppins",
              fontWeight: 400,
              fontSize: "34px",
              lineHeight: "100%",
              letterSpacing: "0%",
              overflow: 'hidden',
              whiteSpace: 'nowrap',
              textOverflow: 'ellipsis',
            }}
          >
            <ECPTooltip title={pageHeadingName} arrow placement="bottom-start"
              slotProps={{
                popper: {
                  modifiers: [
                    {
                      name: 'offset',
                      options: {
                        offset: [0, -10],
                      },
                    },
                  ],
                },
              }}>
              <span>{pageHeadingName}</span>
            </ECPTooltip>
          </ECPBox>
        </ECPGrid>
        <ECPGrid
          size='auto'
          sx={{
            height: "85px",
            display: "flex",
            justifyContent: "flex-end",
            alignItems: "flex-start",
          }}
        >
          <ECPStack
            direction="row"
            spacing={2}
            sx={{ height: "36px", alignItems: "center" }}
          >
            {actions.map((a, idx) => {
              const iconPos = a.iconPosition || "before";

              return a.menuOptions && a.menuOptions.length ? (
                <ECPButton
                  key={a.id ?? `action-${idx}`}
                  label={a.label}
                  variant={a.variant || "outlined"}
                  size="medium"
                  iconName={a.iconName}
                  iconPosition={iconPos}
                  disabled={a.disabled}
                  onClick={(e) => openMenu(e, a.menuOptions)}
                  sx={{ height: "36px" }}
                />
              ) : (
                <ECPButton
                  key={a.id ?? `action-${idx}`}
                  label={a.label}
                  variant={a.variant || "outlined"}
                  size="medium"
                  iconName={a.iconName}
                  iconPosition={iconPos}
                  disabled={a.disabled}
                  onClick={a.onClick}
                  sx={{
                    height: "36px",
                    color:
                      a.variant === "contained"
                        ? "#f5f5f5"
                        : a.id?.toLowerCase() === "cancel"
                          ? "#D81C35"
                          : "#003560",
                    borderColor:
                      a.id?.toLowerCase() === "cancel" ? "#D81C35" : "#003560",
                    backgroundColor: a.variant === "contained" ? "#0081a7" : "",
                  }}
                />
              );
            })}

            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={closeMenu}
            >
              {activeMenuOptions?.map((mo, i) => (
                <MenuItem
                  key={mo.id ?? i}
                  onClick={() => {
                    mo.onClick?.();
                    closeMenu();
                  }}
                >
                  {mo.label}
                </MenuItem>
              ))}
            </Menu>
          </ECPStack>
        </ECPGrid>
      </ECPGrid>
    </ECPBox>
  );
};

export default ECPPageHeader;
