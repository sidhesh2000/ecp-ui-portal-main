import { Utils } from "ecp-utils-lib";
import React, { useState } from "react";
import ECPDialog from "../../dialog";
import { ECPBox } from "../../layout";
import ECPTypography from "../../typography";
import ECPTextField from "../../textfield";
import ECPButton from "../../buttons/ecp-button";
import "./type-delete-modal.scss";
 
interface TypeDeleteModalProps {
  isOpen: boolean;
  deleteItem?: string | number;
  handleModalClose: () => void;
  handleModalOpen: (type?: any) => void;
  actionType?: 'delete' | 'detach';
  isRemoveAction?: boolean;
}
 
const TypeDeleteModal: React.FC<TypeDeleteModalProps> = (props) => {
  const { isOpen, handleModalClose, handleModalOpen, deleteItem, actionType = 'delete', isRemoveAction = false } = props;
  const [confirmMsg, setConfirmMsg] = useState<string>("");
 
  const isDetachAction = actionType === 'detach';
  const actionText = isDetachAction ? 'detach' : isRemoveAction ? 'remove' : 'delete';
  const confirmationText = isDetachAction ? 'DETACH' : isRemoveAction ? 'REMOVE' : 'DELETE';
 
 
  const handleContinue = () => {
    handleModalOpen("delete_confirm");
    setConfirmMsg("");
  };
 
  const handleCancel = () => {
    handleModalClose();
    setConfirmMsg("");
  };
 
  return (
    <ECPDialog
      open={isOpen}
      title={isDetachAction ? "Detach Volume" : isRemoveAction ? 'Remove Confirmation' : Utils.translate("common.type-delete-modal-title")}
      className="type-delete-modal-container"
      body={
        <ECPBox className="type-delete-modal-text-wrap">
          <ECPTypography variant="body2" marginBottom="4px" fontSize="16px">
            You are about to {actionText} the{" "}
            {typeof deleteItem === "string" ? (
              <b>"{deleteItem}"</b>
            ) : typeof deleteItem === "number" ? (
              <b>"{deleteItem}" selected items</b>
            ) : (
              "the selected item"
            )}
            .
          </ECPTypography>
          <ECPTypography
            variant="body2"
            marginBottom="4px"
            className="type-delete-font"
          >
            {isDetachAction ? 'This action will detach the volume from the instance.' : isRemoveAction ? 'This action is temporary. You can add this item again at any time.' : 'This action is permanent and cannot be undone.'}
 
          </ECPTypography>
          <ECPTypography variant="body2" className="type-delete-font">
            To confirm {isDetachAction ? '' : isRemoveAction ? '' : 'deletion'}, type{" "}
            <ECPTypography component="span" color="error">
              {confirmationText}
            </ECPTypography>{" "}
            (case-sensitive) in the text box below.
          </ECPTypography>
          <ECPTextField
            name="type-delete-modal-text-field"
            value={confirmMsg ?? ""}
            ishelpertext={false}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
              setConfirmMsg(e.target.value?.trim());
            }}
            variant="outlined"
            fullWidth
            size="small"
            placeholder={isDetachAction ? "Type DETACH to confirm" : isRemoveAction ? 'Type REMOVE to confirm' : Utils.translate(
              "common.type-delete-modal-placeholder"
            )}
            autoComplete="off"
            onPaste={(e: React.ClipboardEvent<HTMLInputElement>) => {
              e.preventDefault();
            }}
          />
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
            className="type-delete-modal-cancelbtn"
            label={Utils.translate("common.cancel").toUpperCase()}
            variant="outlined"
          />
 
          <ECPButton
            label={Utils.translate("common.continue").toUpperCase()}
            onClick={handleContinue}
            className="type-delete-modal-continuebtn"
            disabled={confirmMsg !== confirmationText}
          />
        </ECPBox>
      }
    />
  );
};
 
export default TypeDeleteModal;


// import { Utils } from "ecp-utils-lib";
// import React, { useState } from "react";
// import ECPDialog from "../../dialog";
// import { ECPBox } from "../../layout";
// import ECPTypography from "../../typography";
// import ECPTextField from "../../textfield";
// import ECPButton from "../../buttons/ecp-button";
// import "./type-delete-modal.scss";

// interface TypeDeleteModalProps {
//   isOpen: boolean;
//   deleteItem?: string | number;
//   handleModalClose: () => void;
//   handleModalOpen: (type?: any) => void;
//   actionType?: 'delete' | 'detach';
// }

// const TypeDeleteModal: React.FC<TypeDeleteModalProps> = (props) => {
//   const { isOpen, handleModalClose, handleModalOpen, deleteItem, actionType = 'delete' } = props;
//   const [confirmMsg, setConfirmMsg] = useState<string>("");

//   const isDetachAction = actionType === 'detach';
//   const actionText = isDetachAction ? 'detach' : 'delete';
//   const confirmationText = isDetachAction ? 'DETACH' : 'DELETE';


//   const handleContinue = () => {
//     handleModalOpen("delete_confirm");
//     setConfirmMsg("");
//   };

//   const handleCancel = () => {
//     handleModalClose();
//     setConfirmMsg("");
//   };

//   return (
//     <ECPDialog
//       open={isOpen}
//       title={isDetachAction ? "Detach Volume" : Utils.translate("common.type-delete-modal-title")}
//       className="type-delete-modal-container"
//       body={
//         <ECPBox className="type-delete-modal-text-wrap">
//           <ECPTypography variant="body2" marginBottom="4px" fontSize="16px">
//             You are about to {actionText} the{" "}
//             {typeof deleteItem === "string" ? (
//               <b>"{deleteItem}"</b>
//             ) : typeof deleteItem === "number" ? (
//               <b>"{deleteItem}" selected items</b>
//             ) : (
//               "the selected item"
//             )}
//             .
//           </ECPTypography>
//           <ECPTypography
//             variant="body2"
//             marginBottom="4px"
//             className="type-delete-font"
//           >
//           {isDetachAction ? 'This action will detach the volume from the instance.' :'This action is permanent and cannot be undone.'}
  
//           </ECPTypography>
//           <ECPTypography variant="body2" className="type-delete-font">
//             To confirm {isDetachAction ? '':'deletion'}, type{" "}
//             <ECPTypography component="span" color="error">
//               {confirmationText}
//             </ECPTypography>{" "}
//             (case-sensitive) in the text box below.
//           </ECPTypography>
//           <ECPTextField
//             name="type-delete-modal-text-field"
//             value={confirmMsg ?? ""}
//             ishelpertext={false}
//             onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
//               setConfirmMsg(e.target.value?.trim());
//             }}
//             variant="outlined"
//             fullWidth
//             size="small"
//             placeholder={isDetachAction ? "Type DETACH to confirm" : Utils.translate(
//               "common.type-delete-modal-placeholder"
//             )}
//             autoComplete="off"
//             onPaste={(e: React.ClipboardEvent<HTMLInputElement>) => {
//               e.preventDefault();
//             }}
//           />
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
//             className="type-delete-modal-cancelbtn"
//             label={Utils.translate("common.cancel").toUpperCase()}
//             variant="outlined"
//           />

//           <ECPButton
//             label={Utils.translate("common.continue").toUpperCase()}
//             onClick={handleContinue}
//             className="type-delete-modal-continuebtn"
//             disabled={confirmMsg !== confirmationText}
//           />
//         </ECPBox>
//       }
//     />
//   );
// };

// export default TypeDeleteModal;
