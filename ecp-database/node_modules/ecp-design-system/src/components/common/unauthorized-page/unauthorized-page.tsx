import './unauthorized-page.scss';
//import { Utils } from "ecp-utils-lib";
import ECPDialog from "../../dialog";
import { ECPBox } from "../../layout";
import ECPTypography from "../../typography";
import ECPButton from "../../buttons/ecp-button";

interface UnauthorizedPageProps {
  onGoToDashboard: () => void;
}

const UnauthorizedPage = ({onGoToDashboard}: UnauthorizedPageProps) => {    

    return (
        <ECPDialog
            open={true}
            onClose={onGoToDashboard}
            title="Access Restricted"
            className="unauthorized-dialog"
            sx={{
                '& .MuiPaper-root': {
                    width: '500px',
                    maxWidth: '90vw',
                    borderRadius: '8px',
                    pb: '6px',
                    border: 'none !important',
                    outline: 'none',
                },
                '& .MuiDialog-paper': {
                    border: 'none !important',
                },
            }}
            body={
                <ECPBox className="unauthorized-content">
                    <ECPTypography variant="body2">
                        {'You do not have the required permissions to view this content. Access is restricted based on your assigned role and RBAC policies. Please contact your administrator if you believe this access is required.'}
                        {/* {Utils.translate('portal.unauthorized.message') || 'You are not authorized to view this content'} */}
                    </ECPTypography>
                </ECPBox>
            }
            actions={
                <ECPBox
                    display="flex"
                    gap="8px"
                    justifyContent="flex-end"
                    width="100%"
                    padding="16px"
                >
                    <ECPButton
                        onClick={onGoToDashboard}
                        sx={{
                            fontWeight: '500',
                            fontSize: '0.8rem',
                            padding: '4px 10px',
                            background: "#0081A7"
                        }}
                        label="Go to Dashboard"
                    />
                </ECPBox>
            }
        />
    );
};

export default UnauthorizedPage;
