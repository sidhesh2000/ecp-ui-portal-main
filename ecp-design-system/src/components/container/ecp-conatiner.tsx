import React, { useState } from 'react';
import {
    Typography,
    Badge,
    IconButton,
    Menu,
    MenuItem,
    ListItemText,
} from '@mui/material';
import ECPDivider from '../divider';
import './ecp-container.scss'
import containericon from '../../../public/images/cube-outline.png'
import vertical3dots from '../../../public/images/dots-vertical (1).png'
import ECPChip from '../chips';
import ECPMuiIcon from '../icons/ecp-mui-icon';

export interface ECPContainerProps {

    title: string;
    /** The subtitle/body text */
    subtitle?: string;
    /** Used storage amount */
    storage_policy?: string;
    used_size?: string
    /** Available storage amount */
    availableSize?: string;
    /** Number of objects/items in the container */
    objectCount?: number;
    /** Click handler for the container */
    onClick?: () => void;
    /** Click handler for the menu (dots) button */
    onMenuClick?: () => void;
    /** Custom CSS class name */
    className?: string;
    create_date?: string;
    public_access_link?: string;
}

interface MenuOptions {
    key?: string;
    value?: string;
}
interface ECPContainerMenuProps {
    onMenuClick?: () => void;
    defaultSelected?: string;
    menuItems?: MenuOptions[];
    onOptionSelect?: (key: string, container_name: string) => void;
}

const ECPContainer: React.FC<ECPContainerProps & ECPContainerMenuProps> = ({
    title,
    subtitle,
    storage_policy,
    used_size,
    objectCount,
    onClick,
    create_date,
    defaultSelected,
    menuItems = [],
    onOptionSelect

}) => {
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
    const [selected, setSelected] = useState<string | undefined>(defaultSelected)

    const handleClick = (event: React.MouseEvent<HTMLElement>) => {
        event.stopPropagation();
        setAnchorEl(event.currentTarget)

    }

    const handlemenuclose = (event?: {}, reason?: "backdropClick" | "escapeKeyDown") => {
        setAnchorEl(null);

        // Small delay to ensure menu fully closes before any subsequent container clicks
        setTimeout(() => {
            // This helps prevent immediate container navigation after menu close
        }, 50);
    }

    const handleContainerClick = (event: React.MouseEvent<HTMLElement>) => {
        // Don't navigate if menu is open - let it close first
        if (anchorEl) {
            return;
        }

        if (onClick) {
            onClick();
        }
    }

    const handleMenuItemSelect = (e: React.MouseEvent<HTMLElement>, key: string) => {
        e.stopPropagation();
        setSelected(key);
        setAnchorEl(null); // Close menu directly instead of calling handlemenuclose

        if (onOptionSelect && title) {
            console.log('this key is triggered with tile', key, title)
            onOptionSelect?.(key, title)
        }
    }
    return (


        <div className="container-card" onClick={handleContainerClick}
            style={{ cursor: onClick ? 'pointer' : 'default', }}>
            <div className='container-header'>
                <div className='container-header-content' >
                    <div className='container-header-icon' >
                        <img

                            src={containericon}
                            alt="Container"
                            className="ecp-container__icon-image"
                        />
                    </div>
                    <div className='container-header-title' >
                        <Typography className="container-title-text"  >
                            {title}
                        </Typography>
                        {subtitle && (
                            <Typography className="ecp-container__subtitle">
                                {subtitle}
                            </Typography>
                        )}
                    </div>
                    <div className='container-header-badge'  >
                        <Badge
                            badgeContent={objectCount}
                            color="primary"
                            className="ecp-container__badge"
                        >


                        </Badge>
                        <IconButton
                            className="ecp-container__menu-button"
                            onClick={handleClick}
                        >
                            <img
                                src={vertical3dots}
                                alt="Menu"
                                className="ecp-container__menu-icon"
                            />
                        </IconButton>
                        <Menu
                            anchorEl={anchorEl}
                            open={Boolean(anchorEl)}
                            onClose={handlemenuclose}
                            slotProps={{
                                root: {
                                    onMouseDown: (e: React.MouseEvent) => {
                                        e.stopPropagation();
                                    }
                                }
                            }}
                        >
                            {menuItems?.map((option: any) => (
                                <MenuItem
                                    key={option.key}
                                    selected={selected === option.key}
                                    onClick={(e) => handleMenuItemSelect(e, option.key)}
                                    sx={{ color: (option.color) }}>

                                    <ECPMuiIcon iconName={option.icon} />
                                    <ListItemText primary={option.value} />
                                </MenuItem>
                            ))}

                        </Menu>
                    </div>
                </div>

            </div >
            <ECPDivider variant='fullWidth' />
            <div className='container-footer' >
                <div className='container-footer-content' >
                    <Typography variant='overline' className='container-footer-text'>Created date:<br />{create_date}</Typography>
                    <Typography variant='overline' className='container-footer-text'>storage policy:<br /> {storage_policy}</Typography>
                </div>
                <div className='container-footer-chip'>
                    <ECPChip
                        label={used_size}
                        variant="filled"
                        size="small"
                        className="ecp-container__chip"
                    />
                </div>
            </div>
        </div >
    );
};

export default ECPContainer;// import React, { useState } from 'react';
// import {
//     Typography,
//     Badge,
//     IconButton,
//     Menu,
//     MenuItem,
//     ListItemText,
// } from '@mui/material';
// import ECPDivider from '../divider';
// import './ecp-container.scss'
// import containericon from '../../../public/images/cube-outline.png'
// import vertical3dots from '../../../public/images/dots-vertical (1).png'
// import ECPChip from '../chips';
// import ECPMuiIcon from '../icons/ecp-mui-icon';

// export interface ECPContainerProps {

//     title: string;
//     /** The subtitle/body text */
//     subtitle?: string;
//     /** Used storage amount */
//     storage_policy?: string;
//     used_size?: string
//     /** Available storage amount */
//     availableSize?: string;
//     /** Number of objects/items in the container */
//     objectCount?: number;
//     /** Click handler for the container */
//     onClick?: () => void;
//     /** Click handler for the menu (dots) button */
//     onMenuClick?: () => void;
//     /** Custom CSS class name */
//     className?: string;
//     create_date?: string;
//     public_access_link?: string;
// }

// interface MenuOptions {
//     key?: string;
//     value?: string;
// }
// interface ECPContainerMenuProps {
//     onMenuClick?: () => void;
//     defaultSelected?: string;
//     menuItems?: MenuOptions[];
//     onOptionSelect?: (key: string, container_name: string) => void;
// }

// const ECPContainer: React.FC<ECPContainerProps & ECPContainerMenuProps> = ({
//     title,
//     subtitle,
//     storage_policy,
//     used_size,
//     objectCount,
//     onClick,
//     create_date,
//     defaultSelected,
//     menuItems = [],
//     onOptionSelect

// }) => {
//     const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
//     const [selected, setSelected] = useState<string | undefined>(defaultSelected)

//     const handleClick = (event: React.MouseEvent<HTMLElement>) => {
//         event.stopPropagation();
//         setAnchorEl(event.currentTarget)

//     }

//     // const handlemenuclose = (e?: React.MouseEvent<HTMLElement>) => {
//     //     e?.stopPropagation();
//     //     setAnchorEl(null);
//     // }
//     const handlemenuclose = (event?: {}, reason?: "backdropClick" | "escapeKeyDown") => {
//         //event?.stopPropagation();
//         setAnchorEl(null);
//     }
//     const handleSelect = (e: React.MouseEvent<HTMLElement>, key: string) => {
//         e.stopPropagation();
//         setSelected(key);
//         handlemenuclose();

//         if (onOptionSelect && title) {
//             console.log('this key is triggered with tile', key, title)
//             onOptionSelect?.(key, title)

//         }


//     }
//     return (


//         <div className="container-card" onClick={onClick}
//             style={{ cursor: onClick ? 'pointer' : 'default', }}>
//             <div className='container-header'>
//                 <div className='container-header-content' >
//                     <div className='container-header-icon' >
//                         <img

//                             src={containericon}
//                             alt="Container"
//                             className="ecp-container__icon-image"
//                         />
//                     </div>
//                     <div className='container-header-title' >
//                         <Typography className="container-title-text"  >
//                             {title}
//                         </Typography>
//                         {subtitle && (
//                             <Typography className="ecp-container__subtitle">
//                                 {subtitle}
//                             </Typography>
//                         )}
//                     </div>
//                     <div className='container-header-badge'  >
//                         <Badge
//                             badgeContent={objectCount}
//                             color="primary"
//                             className="ecp-container__badge"
//                         >


//                         </Badge>
//                         <IconButton
//                             className="ecp-container__menu-button"
//                             onClick={handleClick}
//                         >
//                             <img
//                                 src={vertical3dots}
//                                 alt="Menu"
//                                 className="ecp-container__menu-icon"
//                             />
//                         </IconButton>
//                         <Menu
//                             anchorEl={anchorEl}
//                             open={Boolean(anchorEl)}
//                             onClose={handlemenuclose}
//                         >
//                             {menuItems?.map((option: any) => (
//                                 <MenuItem
//                                     key={option.key}
//                                     selected={selected === option.key}
//                                     onClick={(e) => handleSelect(e, option.key)}
//                                     sx={{ color: (option.color) }}>

//                                     <ECPMuiIcon iconName={option.icon} />
//                                     <ListItemText primary={option.value} />

//                                 </MenuItem>
//                             ))}

//                         </Menu>
//                     </div>
//                 </div>

//             </div >
//             <ECPDivider variant='fullWidth' />
//             <div className='container-footer' >
//                 <div className='container-footer-content' >
//                     <Typography variant='overline' className='container-footer-text'>Created date:<br />{create_date}</Typography>
//                     <Typography variant='overline' className='container-footer-text'>storage policy:<br /> {storage_policy}</Typography>
//                 </div>
//                 <div className='container-footer-chip'>
//                     <ECPChip
//                         label={used_size}
//                         variant="filled"
//                         size="small"
//                         className="ecp-container__chip"
//                     />
//                 </div>
//             </div>
//         </div >
//     );
// };

// export default ECPContainer;