import {
  TextField,
  //Button,
  
} from "@mui/material";
import {  useState } from "react";
import { ECPBox, ECPGrid,ECPFileUploader, ECPTextField,ECPSelect, ECPButton } from "ecp-design-system";
import { Utils } from "ecp-utils-lib";
import "./key-pair-form.scss";
import type { FileWithStatus } from "ecp-design-system";

const KeyPairForm = ({
  mode, //create or import
  newKey,
  setNewKey,
  onCreate,
  onImport,
  onCancel,
  existingKeyPairNames = [], // Array of existing keypair names for duplicate validation
}: any) => {
  const isImport = mode === "import";
    const [publicKeyFiles, setPublicKeyFiles] = useState<FileWithStatus[]>([]);


const handleFileUpload = (files: FileWithStatus[]) => {
    setPublicKeyFiles(files);
    

    // Get the completed file and read its content
    const completedFile = files.find(f => f.status === 'complete')?.file;
    if (completedFile) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event?.target?.result as string;
        setNewKey((prev: any) => ({ ...prev, public_key: text }));
      };
      reader.readAsText(completedFile);
    } else {
      // If no completed file, clear the public key
      setNewKey((prev: any) => ({ ...prev, public_key: "" }));
    }
  };

  const [error, setError] = useState<any>({ name: "", type: "" });

  const validateKeyPairName = (value: string) => {
    const regEx = /^[a-zA-Z0-9@._-]*$/;
    if (!value) return "Key Pair Name is required";
    if (!regEx.test(value)) return "Key Pair Name is formatted incorrectly";
    
    // Check for duplicate names
    if (existingKeyPairNames && existingKeyPairNames.length > 0) {
      const isDuplicate = existingKeyPairNames.some(
        (existingName: string) => existingName.toLowerCase() === value.toLowerCase()
      );
      if (isDuplicate) return "A keypair with this name already exists";
    }
    return "";
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setNewKey((prev: any) => ({ ...prev, name: value }));
    
    // Real-time validation on typing
    const nameError = validateKeyPairName(value);
    setError((prev: any) => ({ ...prev, name: nameError || "" }));
  };

  const validateForm = () => {
    const errors: any = {};
    const nameError = validateKeyPairName(newKey?.name);
    if (nameError) errors.name = nameError;
    if (!newKey.type) errors.type = "Key Type is required.";
    if (isImport) {
      const hasPublicKeyText = !!newKey?.public_key?.trim();
      const hasCompletedFile = publicKeyFiles.some(f => f.status === 'complete');
      if (!hasPublicKeyText && !hasCompletedFile) {
        errors.public_key = "Please upload a valid public key.";
      }
    }
    setError(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = () => {
    if (validateForm()) {
      isImport ? onImport() : onCreate();
    }
  };

  return (
    <ECPBox
    className="keypair-form-container">
      {/* Common Fields */}
      <ECPGrid size={12}>
      <ECPGrid size={12}>
  <ECPGrid
    container
    columns={12}
    columnSpacing={2}
    alignItems="flex-start"
  >
    {/* Key Pair Name */}
    <ECPGrid size={6}>
      <ECPTextField
        required
        id="keyPairName"
        variant="outlined"
        label={Utils.translate("compute.KeyPairs.keyPairName")}
        size="small"
        value={newKey.name || ""}
        fullWidth
        onChange={handleNameChange}
        error={!!error?.name}
        helperText={error?.name}
      />
    </ECPGrid>

    {/* Key Type */}
    <ECPGrid size={3}>
      <ECPSelect
        required
        id="keyPairType"
        label={Utils.translate("compute.KeyPairs.chooseKeyType")}
        size="small"
        variant="outlined"
        value={newKey.type || ""}
        fullWidth
        options={[
          { label: "ssh", value: "ssh" },
          { label: "x509", value: "x509" },
        ]}
        onSelect={(value) => {
          setNewKey((prev: any) => ({
            ...prev,
            type: value,
          }));

          setError((prev: any) => ({
            ...prev,
            type: "",
          }));
        }}
        error={!!error?.type}
        helperText={error?.type}
      />
    </ECPGrid>

    {/* Actions */}
    {/* <ECPGrid size={4}>
      <ECPBox
        sx={{
          display: "flex",
          gap: "12px",
          alignItems: "center",
        }}
      >
        <Button
          variant="contained"
          onClick={handleSubmit}
        >
          Create
        </Button>

        <Button
          variant="outlined"
          onClick={onCancel}
        >
          Cancel
        </Button>
      </ECPBox>
    </ECPGrid> */}

    <ECPGrid size={3}>
  <ECPBox
    sx={{
      display: "flex",
      gap: "12px",
      alignItems: "center",
      width: "100%",
    }}
  >
    <ECPButton
      variant="contained"
      //sx={{ flex: 1 }}
      //className="createBtn"
      onClick={handleSubmit}
          disabled={
            isImport
              ? !newKey?.name || !newKey?.type || !newKey?.public_key
              : !newKey?.name || !newKey?.type
          }
          label={isImport
            ? Utils.translate("compute.KeyPairs.import")
            : Utils.translate("compute.KeyPairs.create")}
        />
    

    <ECPButton
      variant="outlined"
      // sx={{ flex: 1 }}
      onClick={onCancel}
      //className="cancelBtn"
      label={Utils.translate("compute.KeyPairs.cancel")}
    />
    
  </ECPBox>
</ECPGrid>
  </ECPGrid>
</ECPGrid>
</ECPGrid>
      {/* Import Section */}
      <ECPGrid size={12}>
      {isImport && (
        <ECPBox className="import-section">
          <ECPBox sx={{width:'100%'}}>
            <ECPFileUploader
              initialFiles={publicKeyFiles}
              onFilesChange={handleFileUpload}
              multiple={false}
             
              className="keypair-file-uploader"
              />
          </ECPBox>

          <TextField
            label={Utils.translate("compute.KeyPairs.publicKey")}
            size="small"
            className="public_key"
            sx={{width:'100%'}}
            value={newKey.public_key || ""}
            multiline
            onChange={(e) =>
              setNewKey((prev: any) => ({
                ...prev,
                public_key: e.target.value,
              }))
            }
            error={!!error?.public_key}
            helperText={error?.public_key}
          />
        </ECPBox>
      )}
      </ECPGrid>
    </ECPBox>
  );
};

export default KeyPairForm;