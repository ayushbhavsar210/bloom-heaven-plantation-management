import React from "react";
import { MantineReactTable } from "mantine-react-table";
import { Box } from "@mantine/core";

const CommonTable = ({ columns, data, showSelection = false }) => {
  return (
    <Box>
      <MantineReactTable
        columns={columns}
        data={data}

        /* COLUMN FILTERS */
        enableColumnFilters
        columnFilterDisplayMode="popover"

        /* PAGINATION */
        enablePagination
        initialState={{
          pagination: { pageIndex: 0, pageSize: 5 },
        }}

        /* FEATURES */
        enableSorting
        enableRowSelection={showSelection}
        enableGlobalFilter={false}
        enableDensityToggle={false}
        enableFullScreenToggle={false}

        /* STYLE */
        mantineTableProps={{
          striped: true,
          highlightOnHover: true,
          withBorder: true,
        }}
      />
    </Box>
  );
};

export default CommonTable;
