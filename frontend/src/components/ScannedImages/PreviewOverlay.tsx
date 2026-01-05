// Overlay to preview a scanned image in full size.
import { Dialog, IconButton, Image, Portal, createOverlay } from "@chakra-ui/react"
import { MdClose } from "react-icons/md"

export interface PreviewDialogProps { imgSrc: string }

export const previewDialog = createOverlay<PreviewDialogProps>((props) => {
  const { imgSrc, ...rest } = props
  return (
    <Dialog.Root {...rest}>
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content bg="gray.900" maxW="600px" p={4} position="relative">
            <IconButton
              aria-label="Close preview"
              position="absolute"
              top={2}
              right={2}
              onClick={() => previewDialog.close("preview")}
              colorScheme="whiteAlpha"
              size="sm"
            >
              {<MdClose />}
            </IconButton>
            <Image src={imgSrc} alt="Preview" maxH="500px" maxW="100%" borderRadius="md" mx="auto" />
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
})
