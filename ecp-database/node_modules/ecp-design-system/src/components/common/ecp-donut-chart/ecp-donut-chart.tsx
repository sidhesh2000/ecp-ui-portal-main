import React from 'react';
import ECPBox from '../../layout/ecp-box';
import ECPStack from '../../layout/ecp-stack';
import { ECPGrid } from '../../layout';
import ECPTypography from '../../typography';
import ECPDivider from '../../divider';

export type DonutDataItem = {
    value: number;
    name: string;
    color: string;
};

export type ECPDonutChartProps = {
    outerWidth?: string; // e.g. '220px'
    innerWidth?: string; // e.g. '180px'
    chartHeading?: string;
    centerTextView?: 'Percent' | 'Ratio';
    chartHeadingFontSize?: string;
    centerPercentFontSize?: string;
    descriptionFontSize?: string;
    descriptionColorBoxSize?: string;
    displayDescription?: string;
    isShowDetails?: boolean;
    navigateUrl?: string;
    onNavigate?: (url: string) => void; 
    dataArray: DonutDataItem[];
};

const ECPDonutChart: React.FC<ECPDonutChartProps> = ({
    outerWidth = '220px',
    innerWidth = '180px',
    chartHeading = '',
    centerTextView = 'Percent',
    centerPercentFontSize = '48px',
    chartHeadingFontSize = '20px',
    descriptionFontSize = '16px',
    descriptionColorBoxSize = '28px',
    displayDescription = 'bottom',
    isShowDetails = true,
    navigateUrl,
    onNavigate,
    dataArray = []
}) => {
        const handleChartClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!navigateUrl || !onNavigate) return;
        
        const isNormalLeftClick = 
            e.button === 0 &&     
            !e.ctrlKey &&        
            !e.metaKey &&       
            !e.shiftKey &&
            !e.altKey;
        if (isNormalLeftClick) {
            e.preventDefault();
            onNavigate(navigateUrl); 
        }
    };
    const total = centerTextView === 'Percent' ? (dataArray.reduce((s, i) => s + (i.value || 0), 0) || 0) : (dataArray.find((s) => s.name.toLocaleLowerCase() === 'total')?.value || 0);
    // Build conic-gradient stops
    let cumulative = 0;
    const segments = dataArray.map((d) => {
        const start = cumulative;
        const portion = total === 0 ? 0 : (d.value / total) * 360;
        cumulative += portion;
        const end = cumulative;
        if (centerTextView === 'Percent') {
            return `${d.color} ${start}deg ${end}deg`;
        } else {
            return `${(d.name.toLocaleLowerCase() === 'used' && d.value === total && total !== 0) ? '#f00' : d.color} ${start}deg ${end}deg`
        }
    });

    const gradient = `conic-gradient(${segments.join(', ')})`;

    const centerPercent = total === 0 ? 0 : Math.round((dataArray[0]?.value + dataArray[1]?.value || 0) / total * 100);

    const displayDescriptionBottomStyle = { width: outerWidth, margin: 'auto' }

    const displayDescriptionSideStyle = {
        width: outerWidth,
        display: "-webkit-box",
        margin: "0 30px"
    }

    const descriptionBottomStyle = {
        width: '100%',
        marginTop: '24px'
    }

    const descriptionSideStyle = {
        width: '100%',
        marginTop: '24px',
        position: "relative",
        left: "15px"
    }

    return (
        <ECPBox style={{ width: '100%' }}>
            {(chartHeading && centerTextView === 'Percent') && (
                <ECPBox style={{ width: '100%', height: '24px', marginBottom: '32px', textAlign: 'center', fontSize: `${chartHeadingFontSize}`, fontWeight: '500', fontFamily: 'poppins', color: '#262626', lineHeight: '24px', letterSpacing: '0.15px' }}>{chartHeading}</ECPBox>
            )}
            <ECPBox  onClick={handleChartClick} 
            sx={{
                cursor: navigateUrl ? 'pointer' : 'default', 
                transition: 'opacity 0.2s', 
                '&:hover': {
                    opacity: navigateUrl ? 0.85 : 1, 
                },
            }}
            style={displayDescription === 'bottom' ? displayDescriptionBottomStyle : displayDescriptionSideStyle}>
                <ECPBox style={{ width: outerWidth, height: outerWidth, borderRadius: '50%', alignContent: 'center', background: gradient, boxShadow: '0px 4px 4px 0px #00000040 inset' }}>
                    {
                        centerTextView === 'Percent' ?
                            <ECPBox style={{
                                display: 'flex',
                                width: innerWidth,
                                height: innerWidth,
                                justifyContent: 'center',
                                margin: 'auto',
                                alignItems: 'center',
                                borderRadius: '50%',
                                background: 'white',
                                boxShadow: '0px 4px 4px 0px #00000040'
                            }}>
                                <h3 style={{ fontSize: `${centerPercentFontSize}`, fontWeight: '600', fontFamily: 'poppins', color: '#262626' }}>{centerPercent}%</h3>
                            </ECPBox> :
                            <ECPBox style={{
                                display: 'flex',
                                width: innerWidth,
                                height: innerWidth,
                                justifyContent: 'center',
                                margin: 'auto',
                                alignItems: 'center',
                                borderRadius: '50%',
                                background: 'white',
                                boxShadow: '0px 4px 4px 0px #00000040'
                            }}>
                                <ECPBox textAlign={'center'} justifyItems={'center'}>
                                    <ECPTypography sx={{ fontSize: "10px", width: "70px" }}>
                                        {chartHeading}
                                    </ECPTypography>
                                    <ECPTypography sx={{ fontSize: "25px", fontWeight: "bold" }}>
                                        {dataArray.find((s) => s.name.toLocaleLowerCase() === 'used')?.value}
                                    </ECPTypography>
                                    {
                                        dataArray.find((s) => s.name.toLocaleLowerCase() === 'total') !== undefined &&
                                        <>
                                            <div style={{ background: "#000", width: "32px", borderColor: "#000", height: '1px' }}></div>
                                            <ECPTypography sx={{ fontSize: "19px", fontWeight: "500" }}>
                                                {dataArray.find((s) => s.name.toLocaleLowerCase() === 'total')?.value}
                                            </ECPTypography>
                                        </>
                                    }
                                </ECPBox>
                            </ECPBox>
                    }

                </ECPBox>
                {
                    isShowDetails &&
                    <ECPBox style={displayDescription === 'bottom' ? descriptionBottomStyle : descriptionSideStyle}>
                        <ECPStack spacing={'8px'}>
                            {dataArray.map((d, idx) => (
                                <ECPGrid container key={`${d.name}-${idx}`} style={{ alignItems: 'center' }}>
                                    <ECPGrid size={3} style={{ width: `${descriptionColorBoxSize}`, height: `${descriptionColorBoxSize}`, background: d.color }}></ECPGrid>
                                    <ECPGrid size={9} style={{ fontSize: `${descriptionFontSize}`, fontWeight: '400', fontFamily: 'poppins', color: '#262626', lineHeight: '100%', letterSpacing: '0.15px', position: "relative", left: "9px" }}>{d.value.toString().padStart(2, '0')} {d.name}</ECPGrid>
                                </ECPGrid>
                            ))}
                        </ECPStack>
                    </ECPBox>
                }

            </ECPBox>
        </ECPBox>
    );
};

export default ECPDonutChart;