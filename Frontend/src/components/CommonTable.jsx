import React from "react";
import { MantineReactTable } from "mantine-react-table";
import { Box } from "@mantine/core";

const CommonTable = ({ columns, data, showSelection = false }) => {
  return (
    <Box style={{ width: "100%", overflowX: "auto" }}>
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
        enableColumnResizing
        defaultColumn={{
          minSize: 120,
          size: 180,
          maxSize: 480,
        }}

        /* STYLE */
        mantineTableContainerProps={{
          style: {
            width: "100%",
            overflowX: "auto",
          },
        }}
        mantineTableProps={{
          striped: true,
          highlightOnHover: true,
          withBorder: true,
          style: {
            minWidth: "max-content",
          },
        }}
      />
    </Box>
  );
};

export default CommonTable;
