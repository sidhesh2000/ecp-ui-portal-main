import { useState } from "react";
import { ECPAccordian, ECPBox, ECPButton, ECPGrid } from "ecp-design-system";
import "./search-results.scss";
import AccordionContent from "./search-result-content";
import MountSnapshot from "./mount-snpshot/mount-snapshot";
import expandAll from "../../../../../public/expand-all.svg";
import collapseAll from "../../../../../public/collapse-all.svg";

const SearchResults = () => {
  const [expandedIndex, setExpandedIndex] = useState<any>(null);
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const handleOpenMountDialog = () => {
    setIsOpen(true);
  };

  const handleCloseMountDialog = () => {
    setIsOpen(false);
  };

  const handleExpand = (index: number) => {
    setExpandedIndex((prev: any) => (prev === index ? null : index));
  };

  const handleExpandAll = () => {
    setExpandedIndex(-1);
  };

  const handleCollapseAll = () => {
    setExpandedIndex(null);
  };
  const snapshotMockData: any[] = [
    {
      id: "abed6e6d-5bc1-4873-8c84-f2fc2aed5bad",
      date: "06/06/2024 - 01:21:51 PM",
      title: "Snapshot",
      permissions: "Dr-Xr-X----",
      links: 3,
      userId: 0,
      groupId: 0,
      size: "140.0 B",
      createdTime: "Apr 19 2024 6:18 UTC",
      modifiedTime: "Apr 19 2024 6:18 UTC",
      accessedTime: "Apr 19 2024 6:18 UTC",
      path: "/Root/",
    },
    {
      id: "xyz12345-aaaa-bbbb-cccc-1234567890ab",
      date: "06/05/2024 - 11:10:20 AM",
      title: "Snapshot",
      permissions: "Dr-Xr-Xr--",
      links: 2,
      userId: 1,
      groupId: 1,
      size: "200.5 MB",
      createdTime: "Apr 18 2024 5:00 UTC",
      modifiedTime: "Apr 18 2024 5:30 UTC",
      accessedTime: "Apr 18 2024 6:00 UTC",
      path: "/Data/",
    },
  ];

  const fields: any[] = [
    { label: "Permissions", value: "permissions" },
    { label: "Links", value: "links" },
    { label: "User ID", value: "userId" },
    { label: "Group ID", value: "groupId" },
    { label: "Size", value: "size" },
    { label: "Created Time", value: "createdTime" },
    { label: "Modified Time", value: "modifiedTime" },
    { label: "Accessed Time", value: "accessedTime" },
    { label: "Path", value: "path" },
  ];

  return (
    <>
      <ECPGrid size={12}>
        <ECPGrid container columnSpacing={1} rowSpacing={3}>
          <ECPGrid size={12}>
            <ECPBox className="collapse-expand-btnGroup">
              <ECPButton
                label="collapse all"
                variant="outlined"
                className="collapse-expand-btn"
                onClick={handleCollapseAll}
                iconPosition="before"
                startIcon={
                  <img
                    src={collapseAll}
                    alt="collapse"
                    className="btn-images"
                  />
                }
              />
              <ECPButton
                label="expand all"
                variant="outlined"
                className="collapse-expand-btn"
                onClick={handleExpandAll}
                iconPosition="before"
                startIcon={
                  <img
                    src={expandAll}
                    alt="expand"
                    className="btn-images"
                  />
                }
              />
            </ECPBox>
          </ECPGrid>
          <ECPGrid size={12} className="search-result-accordian">
            {snapshotMockData.map((item, index) => {
              const isExpanded =
                expandedIndex === -1 || expandedIndex === index;

              return (
                <ECPAccordian
                  key={item.id}
                  expanded={isExpanded}
                  handleExpand={() => handleExpand(index)}
                  title={`${item.date}  \t  Snapshot (${item.id})`}
                >
                  <AccordionContent
                    data={item}
                    fields={fields}
                    onMount={handleOpenMountDialog}
                  />
                </ECPAccordian>
              );
            })}
          </ECPGrid>
          <MountSnapshot open={isOpen} onClose={handleCloseMountDialog} />
        </ECPGrid>
      </ECPGrid>
    </>
  );
};

export default SearchResults;
