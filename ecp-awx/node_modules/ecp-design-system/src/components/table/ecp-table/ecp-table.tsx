// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck
import * as React from "react";
import "./ecp-table.scss";
import Box from "@mui/material/Box";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
// import TablePagination from '@mui/material/TablePagination';
import TableRow from "@mui/material/TableRow";
import TableSortLabel from "@mui/material/TableSortLabel";
import Paper from "@mui/material/Paper";
import Checkbox from "@mui/material/Checkbox";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import AutorenewIcon from "@mui/icons-material/Autorenew";
import LockIcon from "@mui/icons-material/Lock";
import LockOpenIcon from "@mui/icons-material/LockOpen";
import DeleteIcon from "@mui/icons-material/Delete";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import Button, { ButtonProps } from "@mui/material/Button";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import ECPIcon from "../../icons/ecp-icon/ecp-icon";
import { visuallyHidden } from "@mui/utils";
import {
  Order,
  EnhancedTableProps,
  TableProps,
} from "../../../interfaces/ecp-table-interface";
import Link from "@mui/material/Link";
import Pagination from "@mui/material/Pagination";
import Stack from "@mui/material/Stack";
import { Select } from "@mui/material";
import IconButton from "@mui/material/IconButton";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import CollapsibleRow from "../../collapse/collapsible";
import ECPRowButton from "../../buttons/ECPRowButton/ECPRowButton";
import ECPButton from "../../buttons/ecp-button";
import ECPMuiIcon from "../../icons/ecp-mui-icon";
import { styled } from "@mui/material/styles";
import ListItemText from '@mui/material/ListItemText';

// interface CustomButtonProps
const CustomButton = styled(Button)<{ btnColor?: string }>(({ btnColor }) => ({
  color: btnColor ?? "",
  borderColor: btnColor ?? "",
}));
import { Utils } from "ecp-utils-lib";

function descendingComparator<T>(a: T, b: T, orderBy: keyof T) {
  if (b[orderBy] < a[orderBy]) {
    return -1;
  }
  if (b[orderBy] > a[orderBy]) {
    return 1;
  }
  return 0;
}

function getComparator<Key extends keyof any>(
  order: Order,
  orderBy: Key
): (
  a: { [key in Key]: number | string },
  b: { [key in Key]: number | string }
) => number {
  return order === "desc"
    ? (a, b) => descendingComparator(a, b, orderBy)
    : (a, b) => -descendingComparator(a, b, orderBy);
}

const EnhancedTableHead = (props: EnhancedTableProps) => {
  const {
    headCells,
    onSelectAllClick,
    order,
    orderBy,
    numSelected,
    rowCount,
    onRequestSort,
    showCheckBox,
    showExpandableRow,
  } = props;

  const createSortHandler =
    (property: string) => (event: React.MouseEvent<unknown>) => {
      onRequestSort(event, property);
    };

  return (
    <TableHead>
      <TableRow className="TableHeaderRow">
        {/* Empty column for expand button */}
        {showExpandableRow && <TableCell sx={{
          position: "sticky",
          left: 0,

          zIndex: 4,
          backgroundColor: "#F5F6F8"
        }} />}
        {showCheckBox && (
          <TableCell padding="checkbox" className="TableHeaderCell" sx={{
            position: "sticky",
            left: 0,

            zIndex: 4,
            backgroundColor: "#F5F6F8"
          }}>
            <Checkbox
              color="primary"
              indeterminate={numSelected > 0 && numSelected < rowCount}
              checked={rowCount > 0 && numSelected === rowCount}
              onChange={onSelectAllClick}
              inputProps={{
                "aria-label": "select all desserts",
              }}
            />
          </TableCell>
        )}

        {headCells?.map((headCell, colIndex) => {

          const isLeftSticky = colIndex === 0;
          const isRightSticky = colIndex === headCells.length - 1 &&
            (headCell.type === "action" ||
              headCell.type === "actionButton" ||
              headCell.id === "action" ||
              headCell.id === "actionButton");
          const utilityLeftOffset =
            (props.showExpandableRow ? 52 : 0) +
            (props.showCheckBox ? 56 : 0);
          return (
            <TableCell
              className="TableHeaderCell"
              key={headCell.id as number}
              align={headCell.type === "number" ? "right" : "left"}
              padding={headCell.disablePadding ? "none" : "normal"}
              sortDirection={orderBy === headCell.id ? order : false}
              sx={{
                width: headCell.id === "Foldericon" ? "24px" : "auto",
                minWidth: headCell.id === "icon" ? "24px" : "auto",
                maxWidth: headCell.id === "icon" ? "24px" : "auto",
                position: isLeftSticky || isRightSticky ? "sticky" : "unset",
                left: isLeftSticky ? utilityLeftOffset : undefined,

                right: isRightSticky ? 0 : undefined,
                zIndex: 3,
                backgroundColor: "#F5F6F8"
              }}
            >
              {headCell.id === "action" ||
                headCell.id === "actionButton" ||
                headCell.id === "icon" ||
                headCell.id === "lock_status" ? (
                headCell.label
              ) : (
                <TableSortLabel
                  active={orderBy === headCell.id}
                  direction={orderBy === headCell.id ? order : "asc"}
                  onClick={createSortHandler(headCell.id)}
                >
                  {headCell.label}
                  {orderBy === headCell.id ? (
                    <Box component="span" sx={visuallyHidden}>
                      {/* { order === 'asc' ? <ArrowUpwardIcon fontSize="small" /> : <ArrowDownwardIcon fontSize="small" />} */}
                      {order === "desc"
                        ? "sorted descending"
                        : "sorted ascending"}
                    </Box>
                  ) : null}
                </TableSortLabel>
              )}
            </TableCell>)
        }
        )}
      </TableRow>
    </TableHead>
  );
};

const ECPTable = React.memo((props: TableProps) => {
  const [rowInfo, setRowInfo] = React.useState(props.rows);
  const [order, setOrder] = React.useState<Order>("asc");
  const [orderBy, setOrderBy] = React.useState<keyof any>("");
  const [selected, setSelected] = React.useState<readonly number[]>([]);
  const [page, setPage] = React.useState(1);
  const [rowsPerPage, setRowsPerPage] = React.useState(props.perPage);
  //  expand/collapse
  const [openRowIds, setOpenRowIds] = React.useState<Set<string | number>>(
    new Set()
  );
  const [expandedRowId, setExpandedRowId] = React.useState<null | number>(null);

  // Function to toggle a single row expansion (accordion-like)
  const toggleRow = (id: number | null) => {
    if (id !== null && id !== undefined) {
      const newExpanded = expandedRowId === id ? null : id;
      setExpandedRowId(newExpanded);

      if (newExpanded !== null && props.onRowExpand) {
        props.onRowExpand(id);
      }
    } else {
      console.error("Invalid ID passed to toggleRow:", id); // Log error if ID is invalid
    }
  };

  const handleRequestSort = (
    event: React.MouseEvent<unknown>,
    property: string
  ) => {
    const isAsc = orderBy === property && order === "asc";
    setOrder(isAsc ? "desc" : "asc");
    setOrderBy(property);
    props.doPaginationAndSorting?.(
      property,
      isAsc ? "desc" : "asc",
      page,
      rowsPerPage
    );
  };

  const handleSelectAllClick = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      const newSelected = rowInfo?.map((row: any) => row.id);
      setSelected(newSelected);
      return;
    }
    setSelected([]);
  };

  const handleRowClick = (rowInfo: any) => {
    props.getRowData?.(rowInfo);
  };
  const rowDelete = (rowInfo: any) => {
    props.getRowData?.(rowInfo);
  };

  const handleRowSelect = (
    event: React.MouseEvent<unknown>,
    id: number,
    rowInfo: any
  ) => {
    event.stopPropagation();
    const selectedIndex = selected.indexOf(id);
    let newSelected: readonly number[] = [];

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selected, id);
    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selected.slice(1));
    } else if (selectedIndex === selected.length - 1) {
      newSelected = newSelected.concat(selected.slice(0, -1));
    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(
        selected.slice(0, selectedIndex),
        selected.slice(selectedIndex + 1)
      );
    }
    setSelected(newSelected);
  };

  const handleChangePage = (
    event: React.ChangeEvent<unknown>,
    newPage: number
  ) => {
    setPage(newPage);
    props.doPaginationAndSorting?.(
      orderBy as string,
      order,
      newPage,
      rowsPerPage
    );
  };
  // const handleChangePageCustom = (event: unknown, newPage: number) => {
  //     setPage(newPage);
  // };
  // const handleChangeRowsPerPageCustom = (event: React.ChangeEvent<HTMLInputElement>) => {
  //     setRowsPerPage(parseInt(event.target.value, 10));
  //     setPage(0);
  // };

  const handleChangeRowsPerPage = (event: any) => {
    setRowsPerPage(event.target.value);
    props.doPaginationAndSorting?.(
      orderBy as string,
      order,
      1,
      event.target.value
    );
    // setPage(0);
  };

  // Avoid a layout jump when reaching the last page with empty rows.
  const emptyRows =
    page > 0 ? Math.max(0, (1 + page) * rowsPerPage - rowInfo.length) : 0;

  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const handleActionMenu = (
    event: React.MouseEvent<HTMLButtonElement>,
    row: any,
    col: any
  ) => {
    event.stopPropagation();
    //if (props?.showRowDeleteButton) {
    if (typeof props.doRowAction === "function") {
      props.doRowAction(row, col.id);
    }
    // }

    //submenu >> open menu

    if (Array.isArray(col.actions) && col.actions.length > 0) {
      setAnchorEl(event.currentTarget);
    }
  };

  const closeActionMenu = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    setAnchorEl(null);
  };

  const onRowAction = (
    event: React.MouseEvent<HTMLButtonElement>,
    rowInfo: any,
    action: any
  ) => {
    closeActionMenu(event);
    props.doRowAction?.(rowInfo, action);
  };

  const onOpenMenu = (e: React.MouseEvent<HTMLElement>) => {
    props.passSelectedDataToStack(selected);
    e.stopPropagation();
    setAnchorEl(e.currentTarget);
  }

  const onCloseMenu = () => {
    setAnchorEl(null);
  }

  React.useEffect(() => {
    setRowInfo(props.rows);
    setSelected([]);
  }, [rowInfo, props.rows]);

  // Keep internal pagination state in sync with parent props
  React.useEffect(() => {
    if (props.pageNumber && props.pageNumber !== page) {
      setPage(props.pageNumber);
    }
  }, [props.pageNumber]);

  React.useEffect(() => {
    if (props.perPage && props.perPage !== rowsPerPage) {
      setRowsPerPage(props.perPage);
    }
  }, [props.perPage]);
  const utilityLeftOffset =
    (props.showExpandableRow ? 52 : 0) +
    (props.showCheckBox ? 56 : 0);
  return (
    <Box sx={{ width: "100%" }}>
      <Paper elevation={0} sx={{ width: "100%", mb: 2 }}>
        <Box sx={{ width: "100%", textAlign: "end", padding: "10px 0" }}>
          {props?.showRefreshButton && (
            <Button
              sx={{
                marginRight: "10px",
                color: "#003560",
                borderColor: "#00356080",
              }}
              variant="outlined"
              startIcon={<AutorenewIcon />}
              size="small"
              onClick={(event) => props.doRefresh?.(event)}
            >
              REFRESH
            </Button>
          )}
          {props?.showDeleteButton && (
            <Button
              sx={{ marginRight: "10px" }}
              variant="outlined"
              startIcon={<DeleteIcon />}
              color="error"
              size="small"
              disabled={selected?.length < 2}
              onClick={() => props.doDelete?.(selected)}
            >
              {props.deleteButtonLabel ?? "DELETE"}
            </Button>
          )}
          {props?.showMoreActionButton && (
            <>
              <Button
                sx={{ marginRight: "10px" }}
                variant="outlined"
                endIcon={<ArrowDropDownIcon />}
                size="small"
                disabled={selected?.length < 2}
                onClick={onOpenMenu}
              >
                MORE ACTIONS
              </Button>
              <Menu
                id="ecp-more-action-menu"
                anchorEl={anchorEl}
                open={open}
                onClose={closeActionMenu}
              >
                {props.moreButtonOptions?.map((item) => {
                  const content = (
                    <MenuItem
                      key={item.id}
                      disabled={item.isDisabled}
                      onClick={(e) => {
                        onCloseMenu();
                        item.onClick?.(e);
                      }}
                    >
                      {item.icon && <ListItemIcon>{item.icon}</ListItemIcon>}
                      <ListItemText sx={{ color: item.itemListColor }}>{item.label}</ListItemText>
                    </MenuItem>
                  );

                  return item.dividerBefore ? (
                    <React.Fragment key={`divider-${item.id}`}>
                      <Divider />
                      {content}
                    </React.Fragment>
                  ) : (
                    content
                  );
                })}
              </Menu>
            </>
          )}
          {props?.showDynamicRightButton && (
            <CustomButton
              sx={{ marginRight: "10px" }}
              variant="outlined"
              btnColor={props.dynamicBtnColor}
              startIcon={<ECPMuiIcon iconName={props.dynamicIcon} />}
              size="small"
              disabled={props?.isRemoveEnable ? selected?.length <= 0 : selected?.length <= 1}
              onClick={() => props.doDelete?.(selected)}
            >
              {props.dynamicBtnLabel}
            </CustomButton>
          )}
        </Box>
        <TableContainer >
          <Table
            sx={{ minWidth: 750 }}
            aria-labelledby="tableTitle"
            size="small"
          >
            <EnhancedTableHead
              headCells={props.columns}
              numSelected={selected.length}
              order={order}
              orderBy={orderBy as string}
              onSelectAllClick={handleSelectAllClick}
              onRequestSort={handleRequestSort}
              rowCount={rowInfo.length}
              showCheckBox={props?.showCheckBox}
              showExpandableRow={props?.showExpandableRow}
            />
            <TableBody>
              {rowInfo?.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={
                      (props?.showExpandableRow ? 1 : 0) +
                      (props?.showCheckBox ? 1 : 0) +
                      props.columns.length
                    }
                    align="center">
                    No results found.
                  </TableCell>
                </TableRow>
              ) : (
                rowInfo?.map((row: any, index: number) => {
                  const isItemSelected = selected.includes(row.id);
                  const labelId = `enhanced-table-checkbox-${index}`;
                  const isOpen = openRowIds.has(row.id);

                  return (
                    <>
                      <TableRow
                        hover
                        onClick={() => handleRowClick(row)}
                        role="checkbox"
                        aria-checked={isItemSelected}
                        tabIndex={-1}
                        key={row.id}
                        selected={isItemSelected}
                        sx={{ cursor: "default" }}
                      >
                        {/* Expand button */}
                        {props?.showExpandableRow && (
                          <TableCell padding="checkbox"
                            sx={{
                              position: "sticky",
                              left: 0,
                              zIndex: 3,
                              backgroundColor: "#fff"
                            }}
                          >
                            <IconButton
                              aria-label="expand row"
                              size="small"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleRow(row.id);
                              }}
                            >
                              {isOpen ? (
                                <KeyboardArrowUpIcon />
                              ) : (
                                <KeyboardArrowDownIcon />
                              )}
                            </IconButton>
                          </TableCell>
                        )}

                        {props?.showCheckBox && (
                          <TableCell padding="checkbox"
                            sx={{
                              position: "sticky",
                              left: 0,
                              zIndex: 3,
                              backgroundColor: "#fff"
                            }}
                          >
                            <Checkbox
                              color="primary"
                              checked={isItemSelected}
                              onClick={(event) =>
                                handleRowSelect(event, row.id, row)
                              }
                              inputProps={{
                                "aria-labelledby": labelId,
                              }}
                            />
                          </TableCell>
                        )}
                        {props.columns?.map((col: any, colIndex) => {
                          const isLeftSticky = colIndex === 0;
                          const isRightSticky = colIndex === props.columns.length - 1 &&
                            (col.type === "action" ||
                              col.type === "actionButton" ||
                              col.id === "action" ||
                              col.id === "actionButton");
                          return (
                            <TableCell
                              component="th"
                              id={labelId}
                              scope="row"
                              align={
                                col.type === "action"
                                  ? "left"
                                  : col.type === "number"
                                    ? "right"
                                    : "left"
                              }
                              sx={{
                                width: col.id === "icon" ? "24px" : "auto",
                                minWidth: col.id === "icon" ? "24px" : "auto",
                                maxWidth: col.id === "icon" ? "24px" : "auto",
                                position: isLeftSticky || isRightSticky ? "sticky" : "unset",
                                left: isLeftSticky ? utilityLeftOffset : undefined,
                                right: isRightSticky ? 0 : undefined,
                                zIndex: isLeftSticky || isRightSticky ? 2 : 1,
                                backgroundColor: isLeftSticky || isRightSticky ? "#fff" : "inherit"
                              }}
                            >
                              {col.id === "lock_status" ? (
                                row[col.id] === "Locked" ? (
                                  <LockIcon
                                    fontSize="small"
                                    color="#0081a7"
                                    style={{ color: "#0081a7" }}
                                    title="Locked"
                                  />
                                ) : (
                                  <LockOpenIcon
                                    fontSize="small"
                                    style={{ opacity: "40%", color: "#0081a7" }}
                                    title="Unlocked"
                                  />
                                )
                              ) : col.type !== "action" ? (
                                col.isLink ? (
                                  <Link
                                    component="button"
                                    variant="body2"
                                    underline="none"
                                    align={
                                      col.type === "text" ? "left" : "right"
                                    }
                                    onClick={(event) => {
                                      event.stopPropagation();
                                      props.doClickCellLink?.(row, col);
                                    }}
                                    sx={{
                                      color: "#0076CE",
                                      "&:hover": {
                                        color: "#005B88",
                                        textDecoration: "underline",
                                        cursor: "pointer",
                                      },
                                    }}
                                  >
                                    {row[col.id]}
                                  </Link>
                                ) : (
                                  row[col.id]
                                )
                              ) : (
                                <>
                                  {props?.actionType && row?.isFolder ? (
                                    <ECPButton
                                      label="DELETE"
                                      onClick={() => rowDelete(row)}
                                      sx={{ backgroundColor: "#D81C35", position: "sticky" }}
                                    />
                                  ) : (
                                    <ECPRowButton
                                      handleRowClick={(event: any) =>
                                        handleActionMenu(event, row, col)
                                      }
                                      label={props?.rowBtnLabel}
                                      disabled={props?.isDisabled || false}
                                      btnType={props?.actionType}
                                      startIcon={props?.actionButtonStartIcon}
                                      endIcon={props?.actionButtonEndIcon}
                                      bg={props?.actionButtonBG}
                                      isEndIcon={
                                        Array.isArray(col.actions) &&
                                        col.actions.length > 0
                                      }
                                      sx={{
                                        position: "sticky"
                                      }}
                                    />
                                  )}

                                  {Array.isArray(col.actions) &&
                                    col.actions.length > 0 && (
                                      <Menu
                                        id="basic-menu"
                                        anchorEl={anchorEl}
                                        open={open}
                                        onClose={(event: any) =>
                                          closeActionMenu(event)
                                        }
                                        slotProps={{
                                          list: {
                                            "aria-labelledby": "basic-button",
                                          },
                                        }}
                                      >
                                        {col?.actions?.map(
                                          (action: any, index: number) => {
                                            return (
                                              <MenuItem
                                                key={index}
                                                onClick={(event: any) =>
                                                  onRowAction(
                                                    event,
                                                    row,
                                                    action
                                                  )
                                                }
                                                disabled={action?.isDisabled}
                                                sx={{
                                                  color:
                                                    action?.label ===
                                                      "Delete" ||
                                                      action?.isLabelColor
                                                      ? "#D81C35"
                                                      : "inherit",
                                                  gap: "1rem",
                                                }}
                                              >
                                                {action?.isIcon && (
                                                  <ECPIcon
                                                    iconName={action?.iconName}
                                                  />
                                                )}
                                                {action.label}
                                              </MenuItem>
                                            );
                                          }
                                        )}
                                      </Menu>
                                    )}
                                </>
                              )}
                            </TableCell>
                          );
                        })}
                      </TableRow>
                      {/* Collapsible Details */}
                      {props?.showExpandableRow && (
                        <CollapsibleRow
                          rowId={row.id}
                          isOpen={expandedRowId === row.id}
                          data={
                            props.expandedDetails?.[row.id]?.data?.[0]
                              ? props.expandedDetails?.[row.id]?.data?.[0]
                              : props?.expandedDetails
                                ? props.expandedDetails
                                : row
                          }
                          columnCount={props.columns.length}
                          fields={props?.expandableFields} // Pass fields dynamically
                        />
                      )}
                    </>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
        {rowInfo?.length !== 0 && (
          <div className="tbl-footer">
            {props.totalItem <= Utils?.constants?.perPageRecords ? (
              <>
                <span>Rows Per Page: </span>
                <Select
                  value={Number(rowsPerPage)}
                  onChange={handleChangeRowsPerPage}
                  size="small"
                  className="select-page"
                  style={{ width: "3%", height: "40px" }}
                  disabled={true}
                >
                  {props.pageSize?.map((option: any, idx: number) => (
                    <MenuItem key={idx} value={option} disabled={true}>
                      {option}
                    </MenuItem>
                  ))}
                </Select>
              </>
            ) : (
              <>
                <span>Rows Per Page: </span>
                <Select
                  value={rowsPerPage}
                  onChange={handleChangeRowsPerPage}
                  size="small"
                  className="select-page"
                  style={{ width: "3%", height: "40px" }}
                >
                  {props.pageSize?.map((option: any, idx: number) => (
                    <MenuItem key={idx} value={option}>
                      {option}
                    </MenuItem>
                  ))}
                </Select>
                <div className="tbl-pagination">
                  <Pagination
                    className="table-pagination-text"
                    count={Math.ceil(props.totalItem / props.perPage)}
                    page={page}
                    onChange={handleChangePage}
                    showFirstButton
                    showLastButton
                  />
                </div>
              </>
            )}
          </div>
        )}

      </Paper>
    </Box>
  );
});

export default ECPTable;
