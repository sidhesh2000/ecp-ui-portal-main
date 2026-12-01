import { ECPBox, ECPButton, ECPGrid, ECPTypography } from "ecp-design-system";
import { useNavigate } from "react-router-dom";
import "./note-found-page.scss";

const NotFoundPage = () => {
  const navigate = useNavigate();
  return (
    <ECPGrid size={12} className="not-found-page-grid-wrap">
      <ECPBox className="not-found-page-box-wrap">
        <ECPTypography className="not-found-page-txt">
          Oops ! Something went wrong.
        </ECPTypography>
        <ECPButton
          label="Go to Dashboard"
          variant="outlined"
          className="dashborad-navigate-btn"
          onClick={() => navigate("/dashboard")}
        />
      </ECPBox>
    </ECPGrid>
  );
};

export default NotFoundPage;
