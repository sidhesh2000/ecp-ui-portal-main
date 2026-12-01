import * as React from 'react';
import './ecp-mini-dashboard.scss';
import ECPGrid from '../../layout/ecp-grid';
import ECPButton from '../../buttons/ecp-button';
import { Utils } from 'ecp-utils-lib';
import {
    Add,
    AddCircleOutline,
    Refresh,
    Download,
    Delete,
    Edit,
    Launch,
    Settings,
    Search,
    Visibility,
    MoreVert,
    Save,
    Cancel,
    ArrowBack,
    ArrowForward,
    Upload,
    FileCopy,
    Share
} from '@mui/icons-material';

// Icon mapping
const getIconComponent = (iconName: string): React.ReactNode => {
    const iconMap: Record<string, React.ReactNode> = {
        'add': <Add />,
        'add-circle-outline': <AddCircleOutline />,
        'refresh': <Refresh />,
        'download': <Download />,
        'delete': <Delete />,
        'edit': <Edit />,
        'launch': <Launch />,
        'settings': <Settings />,
        'search': <Search />,
        'visibility': <Visibility />,
        'more-vert': <MoreVert />,
        'save': <Save />,
        'cancel': <Cancel />,
        'arrow-back': <ArrowBack />,
        'arrow-forward': <ArrowForward />,
        'upload': <Upload />,
        'copy': <FileCopy />,
        'share': <Share />
    };

    return iconMap[iconName.toLowerCase()] || null;
};

export interface DashboardItem {
    label: string;
    value?: string | number;
    className?: string;
    showDivider?: boolean;
    dividerClassName?: string;
    //workload type structure
    description?: string;
    subText?: string;
}

export interface DashboardAction {
    label: string;
    onClick: () => void;
    variant?: 'contained' | 'outlined' | 'text';
    className?: string;
    size?: 'small' | 'medium' | 'large';
    sx?: any;
    icon?: string | React.ReactNode;
    iconPosition?: 'start' | 'end';
}

interface ECPMiniDashboardProps {
    variant?: 'default' | 'card';
    title?: string;
    titleTranslationKey?: string;
    items: DashboardItem[];
    actions?: DashboardAction[];
    sx?: any;
    containerSx?: any;
    dashboardSize?: number;
}

const ECPMiniDashboard: React.FC<ECPMiniDashboardProps> = ({
    variant = 'default',
    title,
    titleTranslationKey,
    items,
    actions = [],
    sx,
    containerSx,
    dashboardSize
}) => {

    const displayTitle = titleTranslationKey
        ? Utils.translate(titleTranslationKey)
        : title;

    const hasActions = actions.length > 0;
    const actionsGridSize = hasActions ? 2 : 0;

    /**
     * ============================
     *CARD VARIANT
     * ============================
     */
    if (variant === 'card') {
        return (
            <ECPGrid container columns={12}>
                <ECPGrid
  container
  direction="row"
  size={dashboardSize ||10 }
  columns={dashboardSize|| 10}
  columnSpacing={{ laptop: '16px', desktop: '16px' }}
  sx={{
    borderRadius: "8px",
    border: "1px solid #F5F5F5",
    background: "#F5F5F5",
    boxShadow: "0 4px 4px rgba(0,0,0,0.25)",
    alignItems: "center",
    minHeight: '81px',
    maxHeight: '81px',
    ...containerSx
  }}
>
                    {items.map((item, index) => (
                        <ECPGrid 
                            key={index}
                            size={4}
                            sx={{ 
                                padding: { laptop: '8px', desktop: '16px', monitorL: '16px', monitorXL: '24px' },
                            }}
                        >
                            <div className="workload-item">

                                <div
                                    className="workload-color-bar"
                                    style={{
                                        background:
                                            index === 0 ? "#1976D2" : "#2E7D32"
                                    }}
                                />

                                <div className="workload-content">
                                    <div className="workload-title">
                                        {item.label}
                                    </div>

                                    {item.description && (
                                        <div className="workload-description">
                                            {item.description}
                                        </div>
                                    )}

                                    {item.subText && (
                                        <div className="workload-subtext">
                                            {item.subText}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* {index !== items.length - 1 && (
                                <div className="workload-divider" />
                            )} */}
                        </ECPGrid>
                    ))}

                    {hasActions && (
                        <ECPGrid 
                            size={2}
                            sx={{ 
                                padding: { laptop: '8px', desktop: '16px', 
                                    monitorL: '16px', monitorXL: '24px' },
                                display: 'flex',
                                justifyContent: 'flex-end',
                                alignItems: 'center',
                                minWidth: 'max-content'
                            }}
                        >
                            <div className="workload-actions">
                                {actions.map((action, index) => {
                                    const resolvedIcon =
                                        typeof action.icon === 'string'
                                            ? getIconComponent(action.icon)
                                            : action.icon;

                                return (
                                        <ECPButton
                                            key={index}
                                            variant={action.variant || 'contained'}
                                            onClick={action.onClick}
                                            className={action.className}
                                            size={ 'small'}
                                            sx={action.sx}
                                            label={
                                                resolvedIcon ? (
                                                    <span style={{ display: 'flex', gap: '6px', alignItems: 'center', }}>
                                                        {resolvedIcon}
                                                        {action.label}
                                                    </span>
                                                ) : action.label
                                            }
                                        />
                                    );
                                })}
                            </div>
                        </ECPGrid>
                    )}
                </ECPGrid>
            </ECPGrid>
        );
    }

    /**
     * ============================
     * DEFAULT DASHBOARD (FIXED)
     * ============================
     */
     return (
        <ECPGrid container columns={12}>
            <ECPGrid 
                container 
                direction="row" 
                size={dashboardSize} 
                columns={dashboardSize} 
                className='dashboardlevelcontainer'
                columnSpacing={{ laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' }}
                sx={{
                    borderRadius: "8px",                   
                    border: "1px solid #F5F5F5",
                    background: "#F5F5F5",
                   boxShadow: "0 4px 4px 0 rgba(0, 0, 0, 0.25)",
                    alignItems: "center",
                    minHeight: '81',
                    maxHeight:'81px !important',
                   // height: '81',
                    ...containerSx
                }}
            >
                {/* Title Section */}
                {displayTitle && (
                    <ECPGrid 
                        size={1}
                        sx={{
                            padding: { laptop: '8px', desktop: '16px', monitorL: '16px', monitorXL: '24px' },
                        }}
                    >
                        {displayTitle}
                    </ECPGrid>
                )}

                {/* Dashboard Items */}
                {items.map((item, index) => (
                    <React.Fragment key={`item-${item.label}-${index}`}>
                        <ECPGrid 
                            size={1}
                            className={item.className}
                            sx={{
                                padding: { laptop: '8px', desktop: '16px', monitorL: '16px', monitorXL: '24px' },
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                height: '100%',
                            }}
                        >
                            {item.showDivider && (
                                <span className={item.dividerClassName || "dashboard-divider"}>|</span>
                            )}
                            <span style={{ fontFamily: "Poppins",
fontWeight: "600",
fontStyle: "SemiBold",
fontSize: "48px",
lineHeight: "100%",
letterSpacing: "0.25%",
textTransform: "capitalize",
paddingRight: "0.6rem",
    paddingLeft: "0.6rem"
 }}>
                                {typeof item.value === 'number' && item.value < 10
                                    ? `0${item.value}`
                                    : item.value}
                            </span>
                        </ECPGrid>
                        <ECPGrid 
                            size={1}
                            sx={{
                                padding: { laptop: '8px', desktop: '16px', monitorL: '16px', monitorXL: '24px' },
                            }}
                        >
                            {item.label}
                        </ECPGrid>
                    </React.Fragment>
                ))}

                {/* Actions Section */}
                {hasActions && (
                    <ECPGrid 
                        size={actionsGridSize} 
                        sx={{
                            padding: { laptop: '8px', desktop: '16px', monitorL: '16px', monitorXL: '24px' },
                        }}
                       
                    >
                        {actions.map((action, index) => {
                            // Resolve icon - if it's a string, get the component, otherwise use as-is
                            const resolvedIcon = typeof action.icon === 'string' 
                                ? getIconComponent(action.icon) 
                                : action.icon;

                            return (
                                <ECPButton
                                    key={`action-${action.label}-${index}`}
                                    variant={action.variant || 'contained'}
                                    className={action.className}
                                    size={action.size || 'medium'}
                                    onClick={action.onClick}
                                    label={
                                        resolvedIcon ? (
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                {action.iconPosition === 'end' ? (
                                                    <>
                                                        {action.label}
                                                        {resolvedIcon}
                                                    </>
                                                ) : (
                                                    <>
                                                        {resolvedIcon}
                                                        {action.label}
                                                    </>
                                                )}
                                            </span>
                                        ) : action.label
                                    }
                                    sx={{
                                        float: "right",
                                        marginLeft: index > 0 ? '8px' : '0',
                                        width:"max-content",
                                        ...action.sx
                                        
                                    }}
                                />
                            );
                        })}
                    </ECPGrid>
                )}
            </ECPGrid>
            <ECPGrid size='grow'></ECPGrid>
        </ECPGrid>
    );
};

export default ECPMiniDashboard;