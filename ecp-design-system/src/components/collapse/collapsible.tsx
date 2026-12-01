import * as React from 'react';
import { TableRow, TableCell, Collapse, Box } from '@mui/material';
interface CollapsibleRowProps {
  isOpen: boolean;
  rowId: number;
  data: any;
  columnCount: number;
  fields?: { label: string; value: string | number }[];
}
const CollapsibleRow: React.FC<CollapsibleRowProps> = ({ isOpen, rowId, data, columnCount, fields }) => {
  return (
    <TableRow key={rowId}>
      <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={columnCount + 2}>
        <Collapse in={isOpen} timeout="auto" unmountOnExit>
          <Box sx={{
            margin: 2,
            fontSize: '0.9rem',
            color: '#555',
            wordWrap: 'break-word',
            wordBreak: 'break-word',
            ...(fields && fields.length >= 8 && { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)' })
          }}>
            {fields?.map((field) => (
              <div key={field.value} style={{ display: 'block', wordWrap: 'break-word', wordBreak: 'break-word', whiteSpace: 'normal', color: '#8C8C8C' }} >
                <strong style={{ color: 'black' }}>{field.label}:</strong> {data[field.value] || '—'}
              </div>
            ))}
          </Box>
        </Collapse>
      </TableCell>
    </TableRow>
  );
};

export default CollapsibleRow;
