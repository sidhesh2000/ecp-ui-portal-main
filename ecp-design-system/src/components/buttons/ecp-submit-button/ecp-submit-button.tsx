import { Button, ButtonProps } from "@mui/material";
interface ECPSubmitButtonProps extends ButtonProps {
    label: string;
    onClick: () => void;
    className?: string;
}

const ECPSubmitButton: React.FC<ECPSubmitButtonProps> = ({
    label, onClick, variant = 'contained', type = 'button', className,
    ...rest

}) => {
    return (
        <Button
            variant={variant}
            type={type}
            onClick={onClick}
            className={className}
            {...rest}
            sx={{
                width: "100%",

            }}
        > {label}</Button>
    )
}

export default ECPSubmitButton;










// import { Button,ButtonProps } from "@mui/material";
// interface ECPSubmitButtonProps extends ButtonProps{
//     label:string;
//     onClick:()=> void;
//     className?:string;
// }

//  const ECPSubmitButton:React.FC<ECPSubmitButtonProps> =({
//     label,onClick,variant='contained',type='button',className,
//     ...rest

// }) =>{
//     return(
//         <Button
//         variant={variant}
//         type={type}
//         onClick={onClick}
//         className={className}
//         {...rest}
//     > {label}</Button>
// )
// }

// export default ECPSubmitButton; 