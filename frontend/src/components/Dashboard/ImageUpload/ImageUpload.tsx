// Image upload component used to send labels/photos for OCR processing.
import { Box, Text, VStack, HStack, Button, Input, Icon, IconButton, Image, Spinner } from "@chakra-ui/react"
import { FiUpload, FiImage, FiX } from "react-icons/fi"
import { useMemo, useRef, useState } from "react"


type Props = {
  onImageSelected: (file: File) => void
  loading?: boolean
}

function ImageUpload({ onImageSelected, loading }: Props) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [, setSelectedFile] = useState<File | null>(null)
  const [zoom, setZoom] = useState<number>(1)
  const containerRef = useRef<HTMLDivElement | null>(null)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      setPreviewUrl(URL.createObjectURL(file))
      setZoom(1)
      onImageSelected(file)
    }
  }

  const handleRemoveImage = () => {
    setSelectedFile(null)
    setPreviewUrl(null)
    setZoom(1)
  }

  const zoomPct = useMemo(() => Math.round(zoom * 100), [zoom])

  return (
	<Box backgroundColor="#FAFAFA" borderRadius="md" w="100%" p={6} border={"1px solid #E5E5E5"} boxShadow={"sm"}>
		<VStack align="stretch">
      <HStack>
        <FiUpload size={25} color="#008F96"/>
        <Text fontSize="xl" fontWeight="bold">
          Image Upload
        </Text>
      </HStack>
      <Text fontSize="sm" color="gray.500">
      Upload an image of an appliance energy label for OCR processing
      </Text>
      <Box
      border="2px dashed #D1D5DB"
      borderRadius="md"
      p={0}
      textAlign="center"
      bg="white"
      cursor="pointer"
      position="relative"
      minH="260px"
      w="100%"
      onClick={() => !previewUrl && document.getElementById("appliance-image")?.click()}
      _hover={{ borderColor: "#008F96" }}
      overflow="hidden"
      >
      {!previewUrl ? (
        <VStack gap={2} p={8}>
          <Icon as={FiImage} boxSize={10} color="gray.600" />
          <Text fontWeight="bold" fontSize="lg" color="gray.800">
            Drop your image here
          </Text>
          <Text fontSize="sm" color="gray.500">
            or click to browse files
          </Text>
          <Button
            colorScheme="teal"
            onClick={e => {
              e.stopPropagation()
              document.getElementById("appliance-image")?.click()
            }}
            disabled={!!loading}
          >
            Choose File
          </Button>
          <Input
            type="file"
            id="appliance-image"
            accept="image/*"
            onChange={handleInputChange}
            display="none"
          />
        </VStack>
      ) : (
        <>
          {/* Scrollable container to allow panning when zoomed */}
          <Box
            ref={containerRef}
            position="relative"
            overflow="auto"
            w="100%"
            h={{ base: "320px", md: "420px" }}
            bg="blackAlpha.50"
          >
            <Image
              src={previewUrl}
              alt="Uploaded appliance"
              objectFit="contain"
              w={`${zoomPct}%`}
              h="auto"
              maxW="none"
            />
          </Box>

          {/* Zoom controls */}
          <HStack position="absolute" top={2} left={2} gap={2} bg="white" p={2} borderRadius="md" boxShadow="sm">
            <Button size="xs" onClick={e => { e.stopPropagation(); setZoom(z => Math.max(0.25, +(z - 0.25).toFixed(2))) }} disabled={zoom <= 0.25}>-</Button>
            <Text fontSize="xs" minW="44px" textAlign="center">{zoomPct}%</Text>
            <Button size="xs" onClick={e => { e.stopPropagation(); setZoom(z => Math.min(3, +(z + 0.25).toFixed(2))) }} disabled={zoom >= 3}>+</Button>
            <Button size="xs" variant="outline" onClick={e => { e.stopPropagation(); setZoom(1) }}>Fit</Button>
          </HStack>
          <IconButton
            aria-label="Remove image"
            colorPalette="red"
            size="sm"
            position="absolute"
            top={2}
            right={2}
            onClick={e => {
              e.stopPropagation()
              handleRemoveImage()
            }}
          >
            <FiX />
          </IconButton>

          
          <Button
            mt={4}
            colorPalette="gray"
            position="absolute"
            bottom={2}
            left="50%"
            transform="translateX(-50%)"
            onClick={e => {
              e.stopPropagation()
              document.getElementById("appliance-image")?.click()
            }}
            disabled={!!loading}
          >
            Upload Another Image
          </Button>
          <Input
            type="file"
            id="appliance-image"
            accept="image/*"
            onChange={handleInputChange}
            display="none"
          />
        </>
      )}

      {/* Loading overlay */}
      {loading && (
        <Box position="absolute" inset={0} bg="blackAlpha.400" display="flex" alignItems="center" justifyContent="center">
          <HStack bg="white" p={3} borderRadius="md" boxShadow="md">
            <Spinner size="sm" />
            <Text>Analyzing image…</Text>
          </HStack>
        </Box>
      )}
      </Box>
		</VStack>
	</Box>
  )
}

export default ImageUpload;