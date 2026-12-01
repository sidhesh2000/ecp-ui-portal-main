import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
} from "@mui/material";
import "./ECPAccordion.scss";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import React from "react";
import ECPMuiIcon from "../icons/ecp-mui-icon";

// Import SVG assets directly
import Editicon from "../../../public/images/EditIcon.svg";
import Addicon from "../../../public/images/AddIcon.svg";

export interface ECPAccordianProps {
  title?: string;
  leftIcon?: string;
  children?: React.ReactNode;
  expanded?: boolean;
  handleExpand?: () => void;
}
export default function ECPAccordion(props: ECPAccordianProps) {
  const [internalExpanded, setInternalExpanded] =
    React.useState<boolean>(false);
  const isExpaned = props.expanded ?? internalExpanded;
  const handleAccordionChange = () => {
    if (props.handleExpand) {
      props.handleExpand();
    } else {
      setInternalExpanded((prev) => !prev);
    }
  };

  // Function to render appropriate icon based on leftIcon prop
  const renderIcon = () => {
    if (!props.leftIcon) return null;

    if (props.leftIcon === "edit") {
      return (
        <img
          src={Editicon}
          alt="Edit"
          className="ecp-accordion-icon"
          style={{ width: "24px", height: "24px" }}
        />
      );
    }

    if (props.leftIcon === "add") {
      return (
        <img
          src={Addicon}
          alt="Add"
          className="ecp-accordion-icon"
          style={{ width: "24px", height: "24px" }}
        />
      );
    }

    // Default: use MUI icon system
    return <ECPMuiIcon iconName={props.leftIcon} className="ecp-accordion-icon" />;
  };

  return (
    <Accordion
      expanded={isExpaned}
      onChange={handleAccordionChange}
      className="ecp-accordion"
    >
      <AccordionSummary
        expandIcon={<ExpandMoreIcon className="ecpExpandIcon" />}
        aria-controls="panel-content"
        id="panel-header"
      >
        {renderIcon()}

        {props?.title && (
          <Typography className="accordionTitle">{props.title}</Typography>
        )}
      </AccordionSummary>
      <AccordionDetails className="accordionDetails">
        {props.children}
      </AccordionDetails>
    </Accordion>
  );
}
