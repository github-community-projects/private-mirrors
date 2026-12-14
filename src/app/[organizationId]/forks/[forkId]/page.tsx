'use client'

import { useParams } from 'next/navigation'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useTRPC } from '../../../../utils/trpc'

import {
  KebabHorizontalIcon,
  PencilIcon,
  RepoIcon,
  TrashIcon,
} from '@primer/octicons-react'
import {
  ActionList,
  ActionMenu,
  IconButton,
  Link,
  RelativeTime,
  Stack,
} from '@primer/react'
import { Blankslate, DataTable, Table } from '@primer/react/experimental'
import sharedStyles from 'app/styles/shared.module.css'
import { ForkBreadcrumbs } from 'app/components/breadcrumbs/ForkBreadcrumbs'
import { CreateMirrorDialog } from 'app/components/dialog/CreateMirrorDialog'
import { DeleteMirrorDialog } from 'app/components/dialog/DeleteMirrorDialog'
import { EditMirrorDialog } from 'app/components/dialog/EditMirrorDialog'
import { AppNotInstalledFlash } from 'app/components/flash/AppNotInstalledFlash'
import { ErrorFlash } from 'app/components/flash/ErrorFlash'
import { PendingFlash } from 'app/components/flash/PendingFlash'
import { SuccessFlash } from 'app/components/flash/SuccessFlash'
import { ForkHeader } from 'app/components/header/ForkHeader'
import { Loading } from 'app/components/loading/Loading'
import { SearchWithCreate } from 'app/components/search/SearchWithCreate'
import Fuse from 'fuse.js'
import { useForkData } from 'hooks/useFork'
import { useOrgData } from 'hooks/useOrganization'
import { useCallback, useState } from 'react'

const Fork = () => {
  const { organizationId } = useParams()
  const trpc = useTRPC()
  const { data, isPending } = useQuery(
    trpc.checkInstallation.queryOptions({
      orgId: organizationId as string,
    }),
  )

  const orgData = useOrgData()
  const forkData = useForkData()

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const closeCreateDialog = useCallback(
    () => setIsCreateDialogOpen(false),
    [setIsCreateDialogOpen],
  )
  const openCreateDialog = useCallback(
    () => setIsCreateDialogOpen(true),
    [setIsCreateDialogOpen],
  )

  const [editMirrorName, setEditMirrorName] = useState<string | null>(null)
  const closeEditDialog = useCallback(
    () => setEditMirrorName(null),
    [setEditMirrorName],
  )
  const openEditDialog = useCallback(
    (mirrorName: string) => setEditMirrorName(mirrorName),
    [setEditMirrorName],
  )

  const [deleteMirrorName, setDeleteMirrorName] = useState<string | null>(null)
  const [numberOfMirrorsOnPage, setNumberOfMirrorsOnPage] = useState(0)

  const closeDeleteDialog = useCallback(
    () => setDeleteMirrorName(null),
    [setDeleteMirrorName],
  )
  const openDeleteDialog = useCallback(
    (mirrorName: string, numberOfMirrorsOnPage: number) => {
      setDeleteMirrorName(mirrorName)
      setNumberOfMirrorsOnPage(numberOfMirrorsOnPage)
    },
    [setDeleteMirrorName, setNumberOfMirrorsOnPage],
  )

  const [isCreateErrorFlashOpen, setIsCreateErrorFlashOpen] = useState(false)
  const closeCreateErrorFlash = useCallback(
    () => setIsCreateErrorFlashOpen(false),
    [setIsCreateErrorFlashOpen],
  )
  const openCreateErrorFlash = useCallback(
    () => setIsCreateErrorFlashOpen(true),
    [setIsCreateErrorFlashOpen],
  )

  const [isEditErrorFlashOpen, setIsEditErrorFlashOpen] = useState(false)
  const closeEditErrorFlash = useCallback(
    () => setIsEditErrorFlashOpen(false),
    [setIsEditErrorFlashOpen],
  )
  const openEditErrorFlash = useCallback(
    () => setIsEditErrorFlashOpen(true),
    [setIsEditErrorFlashOpen],
  )

  const [isDeleteErrorFlashOpen, setIsDeleteErrorFlashOpen] = useState(false)
  const closeDeleteErrorFlash = useCallback(
    () => setIsDeleteErrorFlashOpen(false),
    [setIsDeleteErrorFlashOpen],
  )
  const openDeleteErrorFlash = useCallback(
    () => setIsDeleteErrorFlashOpen(true),
    [setIsDeleteErrorFlashOpen],
  )

  const [isCreateSuccessFlashOpen, setIsCreateSuccessFlashOpen] =
    useState(false)
  const closeCreateSuccessFlash = useCallback(
    () => setIsCreateSuccessFlashOpen(false),
    [setIsCreateSuccessFlashOpen],
  )
  const openCreateSuccessFlash = useCallback(
    () => setIsCreateSuccessFlashOpen(true),
    [setIsCreateSuccessFlashOpen],
  )

  const [isCreatePendingFlashOpen, setIsCreatePendingFlashOpen] =
    useState(false)
  const closeCreatePendingFlash = useCallback(
    () => setIsCreatePendingFlashOpen(false),
    [setIsCreatePendingFlashOpen],
  )
  const openCreatePendingFlash = useCallback(
    () => setIsCreatePendingFlashOpen(true),
    [setIsCreatePendingFlashOpen],
  )

  const [isEditSuccessFlashOpen, setIsEditSuccessFlashOpen] = useState(false)
  const closeEditSuccessFlash = useCallback(
    () => setIsEditSuccessFlashOpen(false),
    [setIsEditSuccessFlashOpen],
  )
  const openEditSuccessFlash = useCallback(
    () => setIsEditSuccessFlashOpen(true),
    [setIsEditSuccessFlashOpen],
  )

  const [isDeleteSuccessFlashOpen, setIsDeleteSuccessFlashOpen] =
    useState(false)
  const [deletedMirrorName, setDeletedMirrorName] = useState<string | null>(
    null,
  )
  const closeDeleteSuccessFlash = useCallback(() => {
    setIsDeleteSuccessFlashOpen(false)
    setDeletedMirrorName(null)
  }, [setIsDeleteSuccessFlashOpen, setDeletedMirrorName])
  const openDeleteSuccessFlash = useCallback(
    (mirrorName: string) => {
      setDeletedMirrorName(mirrorName)
      setIsDeleteSuccessFlashOpen(true)
    },
    [setDeletedMirrorName, setIsDeleteSuccessFlashOpen],
  )

  const closeAllFlashes = useCallback(() => {
    closeCreateErrorFlash()
    closeCreateSuccessFlash()
    closeCreatePendingFlash()
    closeEditErrorFlash()
    closeEditSuccessFlash()
    closeDeleteErrorFlash()
    closeDeleteSuccessFlash()
  }, [
    closeCreateErrorFlash,
    closeCreateSuccessFlash,
    closeCreatePendingFlash,
    closeEditErrorFlash,
    closeEditSuccessFlash,
    closeDeleteErrorFlash,
    closeDeleteSuccessFlash,
  ])

  // set search value to be empty string by default
  const [searchValue, setSearchValue] = useState('')

  // values for pagination
  const pageSize = 10
  const [pageIndex, setPageIndex] = useState(0)
  const start = pageIndex * pageSize
  const end = start + pageSize

  const {
    data: getConfigData,
    isPending: configLoading,
    error: configError,
  } = useQuery(
    trpc.getConfig.queryOptions({
      orgId: organizationId as string,
    }),
  )

  const orgLogin = getConfigData?.privateOrg ?? orgData?.data?.login

  const {
    data: createMirrorData,
    isPending: createMirrorLoading,
    mutateAsync: createMirror,
    error: createMirrorError,
  } = useMutation(trpc.createMirror.mutationOptions())

  const {
    data: mirrorsData,
    isPending: mirrorsLoading,
    refetch: refetchMirrors,
    error: listMirrorsError,
  } = useQuery(
    trpc.listMirrors.queryOptions(
      {
        orgId: organizationId as string,
        forkName: forkData?.data?.name ?? '',
      },
      {
        enabled: Boolean(organizationId) && Boolean(forkData?.data?.name),
      },
    ),
  )
  const mirrors = mirrorsData?.mirrors
  const mirrorDeletionEnabled = mirrorsData?.mirrorDeletionEnabled ?? false

  const {
    data: editMirrorData,
    isPending: editMirrorLoading,
    mutateAsync: editMirror,
    error: editMirrorError,
  } = useMutation(trpc.editMirror.mutationOptions())

  const {
    isPending: deleteMirrorLoading,
    mutateAsync: deleteMirror,
    error: deleteMirrorError,
  } = useMutation(trpc.deleteMirror.mutationOptions())

  const handleOnCreateMirror = useCallback(
    async ({ repoName }: { repoName: string }) => {
      // close other flashes and dialogs when this is opened
      closeAllFlashes()
      closeCreateDialog()

      await createMirror({
        newRepoName: repoName,
        orgId: String(orgData?.data?.id),
        forkRepoName: forkData?.data?.name ?? '',
        forkRepoOwner: forkData?.data?.owner.login ?? '',
        forkId: String(forkData?.data?.id),
      })
        .then((res) => {
          if (res.success) {
            if (res.pending) {
              openCreatePendingFlash()
            } else {
              openCreateSuccessFlash()
            }
          }
        })
        .catch((error) => {
          openCreateErrorFlash()
          console.error((error as Error).message)
        })

      refetchMirrors()
    },
    [
      closeAllFlashes,
      closeCreateDialog,
      createMirror,
      refetchMirrors,
      openCreateSuccessFlash,
      openCreatePendingFlash,
      openCreateErrorFlash,
      orgData,
      forkData,
    ],
  )

  const handleOnEditMirror = useCallback(
    async ({
      mirrorName,
      newMirrorName,
    }: {
      mirrorName: string
      newMirrorName: string
    }) => {
      // close other flashes and dialogs when this is opened
      closeAllFlashes()
      closeEditDialog()

      await editMirror({
        orgId: String(orgData?.data?.id),
        mirrorName,
        newMirrorName,
      })
        .then((res) => {
          if (res.success) {
            openEditSuccessFlash()
          }
        })
        .catch((error) => {
          openEditErrorFlash()
          console.error((error as Error).message)
        })

      refetchMirrors()
    },
    [
      closeAllFlashes,
      closeEditDialog,
      editMirror,
      refetchMirrors,
      openEditErrorFlash,
      openEditSuccessFlash,
      orgData,
    ],
  )

  const handleOnDeleteMirror = useCallback(
    async ({ mirrorName }: { mirrorName: string }) => {
      // close other flashes and dialogs when this is opened
      closeAllFlashes()
      closeDeleteDialog()

      try {
        const res = await deleteMirror({
          mirrorName,
          orgId: String(orgData?.data?.id),
        })

        if (res.success) {
          openDeleteSuccessFlash(mirrorName)

          // if the mirror being deleted is the only mirror on the page, go to the previous page
          if (numberOfMirrorsOnPage === 1 && pageIndex > 0) {
            setPageIndex((prev) => Math.max(0, prev - 1))
          }

          refetchMirrors()
        }
      } catch (error) {
        openDeleteErrorFlash()
        console.error((error as Error).message)
      }
    },
    [
      closeAllFlashes,
      closeDeleteDialog,
      deleteMirror,
      openDeleteSuccessFlash,
      openDeleteErrorFlash,
      refetchMirrors,
      numberOfMirrorsOnPage,
      pageIndex,
      orgData,
    ],
  )

  // Rendered identically in both the empty-state and populated branches below.
  // Extracted so any change to flash rendering only needs to be made once.
  const createMirrorFlashes = (
    <>
      <div className={sharedStyles.stackMarginBottom}>
        {createMirrorData &&
          createMirrorData.success &&
          !createMirrorData.pending &&
          isCreateSuccessFlashOpen && (
            <SuccessFlash
              message="You have successfully created a new private mirror at"
              closeFlash={closeCreateSuccessFlash}
              mirrorName={createMirrorData.data?.name}
              mirrorUrl={createMirrorData.data?.html_url}
              orgLogin={createMirrorData.data?.owner.login}
            />
          )}
      </div>
      <div className={sharedStyles.stackMarginBottom}>
        {createMirrorData &&
          createMirrorData.success &&
          createMirrorData.pending &&
          isCreatePendingFlashOpen && (
            <PendingFlash
              closeFlash={closeCreatePendingFlash}
              mirrorName={createMirrorData.data?.name}
              mirrorUrl={createMirrorData.data?.html_url}
              orgLogin={createMirrorData.data?.owner.login}
            />
          )}
      </div>
    </>
  )

  const deleteMirrorSuccessFlash = (
    <div className={sharedStyles.stackMarginBottom}>
      {isDeleteSuccessFlashOpen && deletedMirrorName && (
        <SuccessFlash
          message="You have successfully deleted mirror"
          closeFlash={closeDeleteSuccessFlash}
          mirrorName={deletedMirrorName}
          orgLogin={orgLogin ?? ''}
        />
      )}
    </div>
  )

  // show loading table
  if (mirrorsLoading || configLoading) {
    return (
      <div>
        <ForkHeader forkData={forkData.data} />
        <ForkBreadcrumbs orgData={orgData.data} forkData={forkData.data} />
        <SearchWithCreate
          placeholder="Find a mirror"
          createButtonLabel="Create mirror"
          searchValue={searchValue}
          setSearchValue={setSearchValue}
          openCreateDialog={openCreateDialog}
        />
        <Table.Container>
          <Table.Skeleton
            columns={[
              {
                header: 'Mirror name',
                rowHeader: true,
                width: 'auto',
              },
              {
                header: 'Last updated',
                width: 'auto',
              },
              {
                id: 'actions',
                header: '',
                width: '50px',
                align: 'end',
              },
            ]}
            rows={pageSize}
            cellPadding="spacious"
          />
          <Table.Pagination aria-label="pagination" totalCount={0} />
        </Table.Container>
      </div>
    )
  }

  // show blankslate if no mirrors are found
  if (!mirrors || mirrors.length === 0) {
    return (
      <div>
        <ForkHeader forkData={forkData.data} />
        <div className={sharedStyles.stackMarginBottom}>
          {!isPending && !data?.installed && (
            <AppNotInstalledFlash orgLogin={orgData?.data?.login as string} />
          )}
        </div>
        <div className={sharedStyles.stackMarginBottom}>
          {createMirrorLoading && <Loading message="Creating new mirror..." />}
        </div>
        <div className={sharedStyles.stackMarginBottom}>
          {listMirrorsError && (
            <ErrorFlash
              message={`Failed to fetch mirrors.  ${listMirrorsError.message}`}
            />
          )}
        </div>
        <div className={sharedStyles.stackMarginBottom}>
          {isCreateErrorFlashOpen && (
            <ErrorFlash
              message="Failed to create mirror."
              closeFlash={closeCreateErrorFlash}
            />
          )}
        </div>
        {createMirrorFlashes}
        {deleteMirrorSuccessFlash}
        <ForkBreadcrumbs orgData={orgData.data} forkData={forkData.data} />
        <SearchWithCreate
          placeholder="Find a mirror"
          createButtonLabel="Create mirror"
          searchValue={searchValue}
          setSearchValue={setSearchValue}
          openCreateDialog={openCreateDialog}
        />
        <div className={sharedStyles.blankslateWrapper}>
          <Blankslate>
            <div className={sharedStyles.blankslateIconPad}>
              <Blankslate.Visual>
                <RepoIcon size={24} className={sharedStyles.mutedIcon} />
              </Blankslate.Visual>
            </div>
            <Blankslate.Heading>No mirrors found</Blankslate.Heading>
            <Blankslate.Description>
              Please create a mirror for this fork.
            </Blankslate.Description>
          </Blankslate>
        </div>
        <CreateMirrorDialog
          orgLogin={orgData?.data?.login as string}
          forkParentName={forkData?.data?.parent?.name as string}
          forkParentOwnerLogin={forkData?.data?.parent?.owner.login as string}
          closeDialog={closeCreateDialog}
          isOpen={isCreateDialogOpen}
          createMirror={handleOnCreateMirror}
        />
      </div>
    )
  }

  // set up search
  const fuse = new Fuse(mirrors, {
    keys: ['name', 'owner.name', 'owner.login'],
    threshold: 0.2,
  })

  // perform search if there is a search value
  let mirrorSet = []
  if (searchValue) {
    mirrorSet = fuse.search(searchValue).map((result) => result.item)
  } else {
    mirrorSet = mirrors
  }

  // slice the data based on the pagination
  const mirrorPaginationSet = mirrorSet.slice(start, end)

  return (
    <div>
      <ForkHeader forkData={forkData.data} />
      <div className={sharedStyles.stackMarginBottom}>
        {!isPending && !data?.installed && (
          <AppNotInstalledFlash orgLogin={orgData?.data?.login as string} />
        )}
      </div>
      <div className={sharedStyles.stackMarginBottom}>
        {createMirrorLoading && <Loading message="Creating new mirror..." />}
      </div>
      <div className={sharedStyles.stackMarginBottom}>
        {editMirrorLoading && <Loading message="Updating mirror..." />}
      </div>
      <div className={sharedStyles.stackMarginBottom}>
        {deleteMirrorLoading && <Loading message="Deleting mirror..." />}
      </div>
      <div className={sharedStyles.stackMarginBottom}>
        {configError && (
          <ErrorFlash
            message={`Failed to load config: ${configError.message}`}
          />
        )}
      </div>
      <div className={sharedStyles.stackMarginBottom}>
        {listMirrorsError && (
          <ErrorFlash
            message={`Failed to fetch mirror list: ${listMirrorsError.message}`}
          />
        )}
      </div>
      <div className={sharedStyles.stackMarginBottom}>
        {isCreateErrorFlashOpen && (
          <ErrorFlash
            message={`Failed to create mirror: ${createMirrorError?.message}`}
            closeFlash={closeCreateErrorFlash}
          />
        )}
      </div>
      <div className={sharedStyles.stackMarginBottom}>
        {isEditErrorFlashOpen && (
          <ErrorFlash
            message={`Failed to update mirror: ${editMirrorError?.message}`}
            closeFlash={closeEditErrorFlash}
          />
        )}
      </div>
      <div className={sharedStyles.stackMarginBottom}>
        {isDeleteErrorFlashOpen && (
          <ErrorFlash
            message={`Failed to delete mirror: ${deleteMirrorError?.message}`}
            closeFlash={closeDeleteErrorFlash}
          />
        )}
      </div>
      {createMirrorFlashes}
      <div className={sharedStyles.stackMarginBottom}>
        {editMirrorData && editMirrorData.success && isEditSuccessFlashOpen && (
          <SuccessFlash
            message="You have successfully updated mirror"
            closeFlash={closeEditSuccessFlash}
            mirrorName={editMirrorData.data?.name}
            mirrorUrl={editMirrorData.data?.html_url}
            orgLogin={editMirrorData.data?.owner.login}
          />
        )}
      </div>
      {deleteMirrorSuccessFlash}
      <ForkBreadcrumbs orgData={orgData.data} forkData={forkData.data} />
      <SearchWithCreate
        placeholder="Find a mirror"
        createButtonLabel="Create mirror"
        searchValue={searchValue}
        setSearchValue={setSearchValue}
        openCreateDialog={openCreateDialog}
      />
      <Table.Container>
        <DataTable
          aria-describedby="mirrors table"
          aria-labelledby="mirrors table"
          data={mirrorPaginationSet}
          columns={[
            {
              header: 'Mirror name',
              rowHeader: true,
              field: 'name',
              sortBy: 'alphanumeric',
              width: '400px',
              renderCell: (row) => {
                return (
                  <Link
                    className={sharedStyles.tableLink}
                    href={row.html_url}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    {row.name}
                  </Link>
                )
              },
            },
            {
              header: 'Last updated',
              field: 'updated_at',
              sortBy: 'datetime',
              width: 'auto',
              renderCell: (row) => {
                return (
                  <RelativeTime date={new Date(row.updated_at)} tense="past" />
                )
              },
            },
            {
              id: 'actions',
              header: '',
              width: '50px',
              align: 'end',
              renderCell: (row) => {
                const deleteItem = (
                  <ActionList.Item
                    variant="danger"
                    inactiveText={
                      !mirrorDeletionEnabled
                        ? 'Mirror deletion has been disabled'
                        : undefined
                    }
                    onSelect={() =>
                      openDeleteDialog(row.name, mirrorPaginationSet.length)
                    }
                  >
                    <Stack align="center" direction="horizontal">
                      <Stack.Item>
                        <TrashIcon />
                      </Stack.Item>
                      <Stack.Item>Delete mirror</Stack.Item>
                    </Stack>
                  </ActionList.Item>
                )

                return (
                  <ActionMenu>
                    <ActionMenu.Anchor>
                      <IconButton
                        aria-label={`Actions: ${row.name}`}
                        icon={KebabHorizontalIcon}
                        variant="invisible"
                      />
                    </ActionMenu.Anchor>
                    <ActionMenu.Overlay>
                      <ActionList>
                        <ActionList.Item
                          onSelect={() => {
                            openEditDialog(row.name)
                          }}
                        >
                          <Stack align="center" direction="horizontal">
                            <Stack.Item>
                              <PencilIcon />
                            </Stack.Item>
                            <Stack.Item>Edit mirror</Stack.Item>
                          </Stack>
                        </ActionList.Item>
                        {deleteItem}
                      </ActionList>
                    </ActionMenu.Overlay>
                  </ActionMenu>
                )
              },
            },
          ]}
          cellPadding="spacious"
        />
        <Table.Pagination
          aria-label="pagination"
          defaultPageIndex={pageIndex}
          totalCount={searchValue ? mirrorPaginationSet.length : mirrors.length}
          pageSize={pageSize}
          onChange={({ pageIndex }) => {
            setPageIndex(pageIndex)
          }}
        />
      </Table.Container>
      <CreateMirrorDialog
        orgLogin={orgLogin as string}
        forkParentName={forkData?.data?.parent?.name as string}
        forkParentOwnerLogin={forkData?.data?.parent?.owner.login as string}
        closeDialog={closeCreateDialog}
        isOpen={isCreateDialogOpen}
        createMirror={handleOnCreateMirror}
      />
      <EditMirrorDialog
        orgLogin={orgLogin ?? ''}
        forkParentName={forkData?.data?.parent?.name as string}
        forkParentOwnerLogin={forkData?.data?.parent?.owner.login as string}
        orgId={organizationId as string}
        mirrorName={editMirrorName as string}
        closeDialog={closeEditDialog}
        isOpen={Boolean(editMirrorName)}
        editMirror={handleOnEditMirror}
      />
      <DeleteMirrorDialog
        orgLogin={orgLogin ?? ''}
        orgId={organizationId as string}
        mirrorName={deleteMirrorName as string}
        closeDialog={closeDeleteDialog}
        isOpen={Boolean(deleteMirrorName)}
        deleteMirror={handleOnDeleteMirror}
      />
    </div>
  )
}

export default Fork
