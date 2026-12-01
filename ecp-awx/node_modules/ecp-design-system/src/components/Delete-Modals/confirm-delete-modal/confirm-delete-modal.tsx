import { Utils } from "ecp-utils-lib";
import ECPDialog from "../../dialog";
import { ECPBox } from "../../layout";
import ECPTypography from "../../typography";
import ECPButton from "../../buttons/ecp-button";
import "./confirm-delete-modal.scss";
 
interface ConfirmDeleteModalModalProps {
  isOpen: boolean;
  handleModalClose: () => void;
  handleDelete: () => void;
  actionType?: 'delete' | 'detach';
  isRemoveAction?: boolean;
}
 
const ConfirmDeleteModalModal: React.FC<ConfirmDeleteModalModalProps> = (
  props
) => {
  //const { isOpen, handleModalClose, handleDelete } = props;
 
  const { isOpen, handleModalClose, handleDelete, actionType = 'delete', isRemoveAction = false } = props;
 
  const isDetachAction = actionType === 'detach';
  const actionText = isDetachAction ? 'Detach' : 'Delete';
  const titleKey = isDetachAction ? 'Confirm Detach' : isRemoveAction ? 'Final Remove Confirmation' : Utils.translate("common.confirm-delete-modal.title");
  const buttonLabel = isDetachAction ? 'DETACH' : isRemoveAction ? 'REMOVE' : Utils.translate("common.delete").toUpperCase();
  const helperText1 = isDetachAction
    ? 'Are you sure you want to detach this volume?'
    : isRemoveAction ? 'Are you sure you want to remove this item?' : Utils.translate("common.confirm-delete-modal.helpertext-line1");
  const helperText2 = isDetachAction
    ? 'This action will detach the volume from the instance.'
    : isRemoveAction ? 'This action is temporary. You can add this item again at any time.' : Utils.translate("common.confirm-delete-modal.helpertext-line2");
 
  const handleConfirmClick = () => {
    handleDelete();
  };
 
  const handleCancel = () => {
    handleModalClose();
  };
  return (
    <ECPDialog
      open={isOpen}
      title={titleKey}
      className="confirm-delete-modal-container"
      body={
        <ECPBox className="confirm-delete-modal-text-wrap">
          <ECPTypography variant="body2" fontSize="16px">
            {helperText1}
          </ECPTypography>
 
          <ECPTypography variant="body2" fontSize="16px">
            {helperText2}
          </ECPTypography>
        </ECPBox>
      }
      actions={
        <ECPBox
          display="flex"
          gap="8px"
          justifyContent="end"
          padding="0 16px 10px"
        >
          <ECPButton
            onClick={handleCancel}
            className="confirm-delete-modal-cancelbtn"
            label={Utils.translate("common.cancel").toUpperCase()}
            variant="outlined"
          />
 
          <ECPButton
            label={buttonLabel}
            onClick={handleConfirmClick}
            color="error"
            className="confirm-delete-modal-deletebtn"
          />
        </ECPBox>
      }
    />
  );
};
 
export default ConfirmDeleteModalModal;
 

// import { Utils } from "ecp-utils-lib";
// import ECPDialog from "../../dialog";
// import { ECPBox } from "../../layout";
// import ECPTypography from "../../typography";
// import ECPButton from "../../buttons/ecp-button";
// import "./confirm-delete-modal.scss";

// interface ConfirmDeleteModalModalProps {
//   isOpen: boolean;
//   handleModalClose: () => void;
//   handleDelete: () => void;
//   actionType?: 'delete' | 'detach';
// }

// const ConfirmDeleteModalModal: React.FC<ConfirmDeleteModalModalProps> = (
//   props
// ) => {
//   //const { isOpen, handleModalClose, handleDelete } = props;

//    const { isOpen, handleModalClose, handleDelete, actionType = 'delete' } = props;

//   const isDetachAction = actionType === 'detach';
//   const actionText = isDetachAction ? 'Detach' : 'Delete';
//   const titleKey = isDetachAction ? 'Confirm Detach' : Utils.translate("common.confirm-delete-modal.title");
//   const buttonLabel = isDetachAction ? 'DETACH' : Utils.translate("common.delete").toUpperCase();
//   const helperText1 = isDetachAction 
//     ? 'Are you sure you want to detach this volume?'
//     : Utils.translate("common.confirm-delete-modal.helpertext-line1");
//   const helperText2 = isDetachAction
//     ? 'This action will detach the volume from the instance.'
//     : Utils.translate("common.confirm-delete-modal.helpertext-line2");

//   const handleConfirmClick = () => {
//     handleDelete();
//   };

//   const handleCancel = () => {
//     handleModalClose();
//   };
//   return (
//     <ECPDialog
//       open={isOpen}
//       title={titleKey}
//       className="confirm-delete-modal-container"
//       body={
//         <ECPBox className="confirm-delete-modal-text-wrap">
//           <ECPTypography variant="body2" fontSize="16px">
//              {helperText1}
//           </ECPTypography>

//           <ECPTypography variant="body2" fontSize="16px">
//              {helperText2}
//           </ECPTypography>
//         </ECPBox>
//       }
//       actions={
//         <ECPBox
//           display="flex"
//           gap="8px"
//           justifyContent="end"
//           padding="0 16px 10px"
//         >
//           <ECPButton
//             onClick={handleCancel}
//             className="confirm-delete-modal-cancelbtn"
//             label={Utils.translate("common.cancel").toUpperCase()}
//             variant="outlined"
//           />

//           <ECPButton
//             label={buttonLabel}
//             onClick={handleConfirmClick}
//             color="error"
//             className="confirm-delete-modal-deletebtn"
//           />
//         </ECPBox>
//       }
//     />
//   );
// };

// export default ConfirmDeleteModalModal;
