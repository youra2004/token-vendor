type AddressLinkWrapperProps = {
  children: React.ReactNode;
  disableAddressLink?: boolean;
  blockExplorerAddressLink?: string | undefined;
};

export const AddressLinkWrapper = ({ children }: AddressLinkWrapperProps) => {
  return <>{children}</>;
};
