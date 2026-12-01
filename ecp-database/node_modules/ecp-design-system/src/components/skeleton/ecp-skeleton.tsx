// ecp-skeleton.tsx
import React from 'react';
import { Skeleton } from '@mui/material';
import type { SkeletonProps } from '@mui/material';

export interface ECPSkeletonProps extends SkeletonProps {
    /**
     * Convenience prop to render a donut-like circular skeleton
     * by just passing diameter (in px). If provided, it overrides width/height.
     */
    donutDiameter?: number;

    /**
     * Convenience: render a typical section header skeleton (text line),
     * default width/height if not provided via props.
     */
    headerLine?: boolean;

    /**
     * Convenience: when rendering inline labels, this applies a small line.
     */
    line?: boolean;
}

const ECPSkeleton: React.FC<ECPSkeletonProps> = ({
    donutDiameter,
    headerLine,
    line,
    variant,
    width,
    height,
    sx,
    animation = 'wave',
    ...rest
}) => {
    // Decide variant/size from convenience props if passed
    let resolvedVariant = variant;
    let resolvedWidth = width as number | string | undefined;
    let resolvedHeight = height as number | string | undefined;

    if (donutDiameter) {
        resolvedVariant = 'circular';
        resolvedWidth = donutDiameter;
        resolvedHeight = donutDiameter;
    }

    if (headerLine) {
        resolvedVariant = 'text';
        resolvedWidth = resolvedWidth ?? 180;
        resolvedHeight = resolvedHeight ?? 24;
    }

    if (line) {
        resolvedVariant = 'text';
        resolvedWidth = resolvedWidth ?? '60%';
        resolvedHeight = resolvedHeight ?? 16;
    }

    return (
        <Skeleton
            variant={resolvedVariant}
            width={resolvedWidth}
            height={resolvedHeight}
            sx={sx}
            animation={animation}
            {...rest}
        />
    );
};

export default ECPSkeleton;